import pandas as pd
import numpy as np
import datetime
import re
import time
import os
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from transformers import AutoTokenizer, AutoModelForSequenceClassification, AdamW
from sklearn.model_selection import train_test_split
from sklearn.metrics import f1_score
from tqdm.auto import tqdm
import matplotlib.pyplot as plt

# ★ 사용자 정의 모듈 경로 확인 (ml_pipeline/utils/custom_dataset.py 등에 있어야 함)
from utils.Custom_utils import FocalLoss, calculate_confusion_matrix, KoreanTextDataset

import warnings

warnings.filterwarnings("ignore")
from transformers import logging
logging.set_verbosity_error()
# 1. GPU 설정
if torch.cuda.is_available():
    device = torch.device('cuda')
    print(f"Available GPUs: {torch.cuda.device_count()}")
else:
    device = torch.device('cpu')
    print("CUDA device is not available. Using CPU.")

# 2. 하이퍼파라미터 및 경로 설정
# CFG = {
#     'EPOCHS': 15,  # 텍스트는 10~20 epoch면 충분합니다.
#     'LEARNING_RATE': 2e-5,
#     'BATCH_SIZE': 16,  # 텍스트 전용이라 배치 크기를 늘려도 됩니다. (8 -> 16)
#     'SEED': 69,
#     'MAX_LEN': 128,  # 문장 길이를 적절히 조절 (속도 향상)
#     'EARLY_STOP': 5,
#     'MODEL_ID': 'klue/roberta-base',
#     'CRITERION': FocalLoss()
# }
CFG = {
    'EPOCHS': 10,       # 15도 괜찮지만, 데이터가 많아져서(증강됨) 10회면 충분할 수 있습니다.
    'LEARNING_RATE': 2e-5, # 유지
    'BATCH_SIZE': 8,    # 중요! 길이를 512로 늘리면 메모리 부족할 수 있으니 16 -> 8로 줄이세요.
    'SEED': 69,
    'MAX_LEN': 512,     # [수정] 128 -> 512 (데이터가 잘리지 않게 최대치 사용)
    'EARLY_STOP': 5,
    'MODEL_ID': 'klue/roberta-base',
    'CRITERION': FocalLoss()
}


# 경로 설정 (도커 내부 경로 기준)
# ★ 아까 전처리/스플릿 했던 CSV 파일 경로를 여기에 적으세요.
DATA_PATH = "datasets/train_set.csv"

# 모델과 그래프 저장될 폴더 (없으면 자동 생성)
WEIGHT_DIR = "weight"
HISTORY_DIR = "history"
os.makedirs(WEIGHT_DIR, exist_ok=True)
os.makedirs(HISTORY_DIR, exist_ok=True)


def set_seed(seed=CFG['SEED']):
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


set_seed()

print(f"Training Parameters: {CFG}")

# 3. 데이터 로드 및 전처리
if not os.path.exists(DATA_PATH):
    print(f"❌ 에러: 데이터 파일이 없습니다. 경로를 확인하세요: {DATA_PATH}")
    exit()

df = pd.read_csv(DATA_PATH)
print(f"Data Loaded. Shape: {df.shape}")

# ★ 핵심: 라벨 매핑 (위기단계용)
label_mapping = {
    "정상": 0, "정상군": 0,
    "관찰필요": 1, "관심군": 1, "관찰": 1,
    "상담필요": 2, "상담": 2,
    "응급": 3, "위기아동": 3,
    "학대의심": 4, "학대": 4
}

# 라벨 변환
if df['label'].dtype == 'O':  # 문자열인 경우에만 매핑
    df['label'] = df['label'].map(label_mapping)

# 매핑 안 된 데이터(NaN) 제거
df = df.dropna(subset=['label'])
df['label'] = df['label'].astype(int)


# Train/Valid 나누기
# if 'split' in df.columns:
#     print("Using existing split column...")
#     train_df = df[df['split'] == 'train']
#     val_df = df[df['split'] == 'valid']
# else:
#     print("Split column not found. Splitting automatically (8:2)...")
#     train_df, val_df = train_test_split(
#         df, test_size=0.2, random_state=CFG['SEED'], stratify=df['label']
#     )
#
# print(f"Train Set: {len(train_df)} | Valid Set: {len(val_df)}")
# print("Train Label Distribution:\n", train_df['label'].value_counts())



# Train/Valid 나누기
if 'split' in df.columns:
    print("Using existing split column...")
    train_df = df[df['split'] == 'train']
    val_df = df[df['split'] == 'valid']
else:
    print("Split column not found. Splitting automatically (8:2)...")
    train_df, val_df = train_test_split(
        df, test_size=0.2, random_state=CFG['SEED'], stratify=df['label']
    )

print(f"Train Set: {len(train_df)} | Valid Set: {len(val_df)}")
print("Train Label Distribution:\n", train_df['label'].value_counts())





# 4. 학습 함수 정의
def train_model(model, tokenizer, train_df, val_df, epochs, epochs_earlystop):
    # Dataset 생성 (audio_text 컬럼 사용)
    # ★ 주의: Custom_utils.py의 KoreanTextDataset이 'audio_text' 컬럼을 읽는지 확인하세요.
    train_data = KoreanTextDataset(train_df, tokenizer, CFG['MAX_LEN'])
    val_data = KoreanTextDataset(val_df, tokenizer, CFG['MAX_LEN'])

    train_dataloader = DataLoader(train_data, batch_size=CFG['BATCH_SIZE'], num_workers=4, shuffle=True)
    val_dataloader = DataLoader(val_data, batch_size=CFG['BATCH_SIZE'], num_workers=4)

    optimizer = AdamW(model.parameters(), lr=CFG['LEARNING_RATE'])
    criterion = CFG['CRITERION']
    scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode='min', factor=0.5, patience=2, verbose=True)

    best_score = 0
    no_improve = 0

    train_losses = []
    val_losses = []
    val_f1_scores = []

    print("🚀 Training Start...")

    for epoch in range(epochs):
        model.train()
        running_loss = 0.0

        # Training Loop
        for data in tqdm(train_dataloader, desc=f"Epoch {epoch + 1}"):
            ids = data['ids'].to(device)
            mask = data['mask'].to(device)
            token_type_ids = data.get('token_type_ids')
            if token_type_ids is not None:
                token_type_ids = token_type_ids.to(device)

            labels = data['labels'].to(device)

            optimizer.zero_grad()
            outputs = model(input_ids=ids, attention_mask=mask, token_type_ids=token_type_ids)

            loss = criterion(outputs.logits, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item()

        # Validation Loop
        model.eval()
        val_loss = 0.0
        preds, true_labels = [], []

        with torch.no_grad():
            for data in val_dataloader:
                ids = data['ids'].to(device)
                mask = data['mask'].to(device)
                token_type_ids = data.get('token_type_ids')
                if token_type_ids is not None:
                    token_type_ids = token_type_ids.to(device)
                labels = data['labels'].to(device)

                outputs = model(input_ids=ids, attention_mask=mask, token_type_ids=token_type_ids)

                loss = criterion(outputs.logits, labels)
                val_loss += loss.item()

                preds += outputs.logits.argmax(1).cpu().numpy().tolist()
                true_labels += labels.cpu().numpy().tolist()

        avg_train_loss = running_loss / len(train_dataloader)
        avg_val_loss = val_loss / len(val_dataloader)
        val_f1 = f1_score(true_labels, preds, average='weighted')

        print(
            f"Epoch {epoch + 1} | Train Loss: {avg_train_loss:.4f} | Val Loss: {avg_val_loss:.4f} | F1 Score: {val_f1:.4f}")

        # 기록 저장
        train_losses.append(avg_train_loss)
        val_losses.append(avg_val_loss)
        val_f1_scores.append(val_f1)

        scheduler.step(avg_val_loss)

        # Best Model 저장
        if val_f1 > best_score:
            best_score = val_f1
            # GPU -> CPU로 옮겨서 저장 (호환성 위해)
            save_path = f"{WEIGHT_DIR}/best_model.pth"
            torch.save(model.state_dict(), save_path)
            print(f"✨ Best Model Saved! (F1: {best_score:.4f})")
            no_improve = 0
        else:
            no_improve += 1

        if no_improve >= epochs_earlystop:
            print("🛑 Early Stopping Activated.")
            break

    # 학습 그래프 그리기
    plt.figure(figsize=(12, 6))
    plt.plot(train_losses, label='Train Loss')
    plt.plot(val_losses, label='Val Loss')
    plt.title("Loss History")
    plt.legend()
    plt.savefig(f'{HISTORY_DIR}/loss_history.png')

    plt.figure(figsize=(12, 6))
    plt.plot(val_f1_scores, label='Val F1 Score')
    plt.title("F1 Score History")
    plt.legend()
    plt.savefig(f'{HISTORY_DIR}/f1_history.png')

    return model


# 5. 실행부
if __name__ == "__main__":
    start_time = time.time()

    # 토크나이저 & 모델 로드
    tokenizer = AutoTokenizer.from_pretrained(CFG['MODEL_ID'])
    # num_labels=5 (위기단계 5개)
    model = AutoModelForSequenceClassification.from_pretrained(CFG['MODEL_ID'], num_labels=5)
    model.to(device)

    # 학습 시작
    train_model(model, tokenizer, train_df, val_df, epochs=CFG['EPOCHS'], epochs_earlystop=CFG['EARLY_STOP'])

    end_time = time.time()
    print(f"✅ Total Training Time: {(end_time - start_time) / 60:.2f} min")