import pandas as pd
import numpy as np
import torch
from torch.utils.data import DataLoader
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from sklearn.metrics import f1_score
from utils.Custom_utils import calculate_confusion_matrix, KoreanTextDataset
import warnings

warnings.filterwarnings("ignore")

# GPU 설정
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
print("device : ", device)


def set_seed(seed=69):
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


set_seed()

####################################################################################################

# 1. 평가용 데이터셋 경로 (아까 전처리 코드로 만든 파일 경로로 수정)
csv_path = "datasets/test_set.csv"
df = pd.read_csv(csv_path)

# 2. 모델 가중치 경로 (★ 학습 완료 후 생성된 .pth 파일 경로로 꼭 바꿔주세요!)
# 예: ./risk_classifier_best.pth
model_path = "weight/crisis_cf.pth"

# 3. 결과 저장 경로
result_path = "result/crisis_results_01.csv"

####################################################################################################

# 4. 라벨 매핑 (위기단계에 맞춰 수정)
# 학습 때 사용한 매핑과 100% 일치해야 합니다.
label_mapping = {
    "정상": 0,
    "관찰필요": 1,
    "상담필요": 2,
    "응급": 3,
    "학대의심": 4
}

# 데이터프레임의 라벨(텍스트)을 숫자(0~4)로 변환
# 만약 데이터셋에 이미 숫자로 저장되어 있다면 이 부분은 건너뛰어도 되지만, 안전을 위해 확인
if df['label'].dtype == 'O':  # Object(문자열) 타입이면 매핑 적용
    df['label'] = df['label'].map(label_mapping)
    # 매핑되지 않은(NaN) 데이터가 있다면 제거
    df = df.dropna(subset=['label'])
    df['label'] = df['label'].astype(int)

test_df = df.copy()

print("Test label distribution:")
print(test_df['label'].value_counts())
print(f"Test_data shape : {test_df.shape}")

# 5. 모델 로드 (num_labels=5 확인)
model_id = "klue/roberta-base"
tokenizer = AutoTokenizer.from_pretrained(model_id)
model = AutoModelForSequenceClassification.from_pretrained(model_id, num_labels=5)

# 6. 데이터셋 로드
# KoreanTextDataset이 'audio_text' 컬럼을 인식 못할 수 있으니 확인 필요
# 만약 에러나면 아래 주석 해제하여 컬럼명 변경
# test_df = test_df.rename(columns={'audio_text': 'text'})

test_data = KoreanTextDataset(test_df, tokenizer, 512)  # 학습 때 max_len과 맞추는 게 좋음 (128 추천)
test_dataloader = DataLoader(test_data, batch_size=8, num_workers=4)

# 7. 가중치(Weight) 불러오기
try:
    model.load_state_dict(torch.load(model_path, map_location=device))
    print(f"✅ 모델 가중치 로드 완료: {model_path}")
except Exception as e:
    print(f"❌ 모델 로드 실패! 경로를 확인하세요: {model_path}")
    print(f"에러 메시지: {e}")
    exit()

model.to(device)
model.eval()

# 8. 추론 (Inference)
preds, true_labels = [], []

print("평가 시작...")
with torch.no_grad():
    for data in test_dataloader:
        ids = data['ids'].to(device)
        mask = data['mask'].to(device)
        token_type_ids = data.get('token_type_ids')
        if token_type_ids is not None:
            token_type_ids = token_type_ids.to(device)

        labels = data['labels'].to(device)

        outputs = model(input_ids=ids, attention_mask=mask, token_type_ids=token_type_ids)

        preds += outputs.logits.argmax(1).detach().cpu().numpy().tolist()
        true_labels += labels.detach().cpu().numpy().tolist()

# 9. 결과 계산
val_f1 = f1_score(true_labels, preds, average='weighted')
print(f"\n🏆 Test F1 Score : {val_f1:.4f}")

try:
    cm, cr = calculate_confusion_matrix(preds, true_labels)
    print("\n=== Confusion Matrix ===")
    print(cm)
    print("\n=== Classification Report ===")
    print(cr)
except Exception:
    print("confusion matrix 계산 중 오류 발생 (utils 확인 필요)")


# 10. 결과 저장 (숫자 -> 텍스트로 복원)
def reverse_label_map(label_idx):
    for k, v in label_mapping.items():
        if v == label_idx:
            return k
    return "Unknown"


test_df['prediction'] = preds
test_df['prediction_text'] = test_df['prediction'].apply(reverse_label_map)
test_df['label_text'] = test_df['label'].apply(reverse_label_map)

# 필요한 컬럼만 저장
result_df = test_df[['file', 'label_text', 'prediction_text', 'audio_text']]
result_df.to_csv(result_path, index=False, encoding='utf-8-sig')

print(f"\n✅ 결과 저장 완료: {result_path}")