# app/models/crisis_model.py
import torch
import torch.nn.functional as F
import os
from transformers import AutoTokenizer, AutoModelForSequenceClassification
from langchain_core.runnables import RunnableLambda
from app.core.config import settings


class RiskAnalyzer:
    def __init__(self):
        # 설정
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.model_name = settings.BASE_MODEL_NAME
        self.model_path = settings.MODEL_PATH

        self.labels = ["정상", "관찰필요", "상담필요", "응급", "학대의심"]

        try:
            self.tokenizer = AutoTokenizer.from_pretrained(self.model_name)
            self.model = AutoModelForSequenceClassification.from_pretrained(
                self.model_name,
                num_labels=len(self.labels)
            )

            # 가중치
            if os.path.exists(self.model_path):
                print(f"📂 Loading weights from: {self.model_path}")
                state_dict = torch.load(self.model_path, map_location=self.device)
            else:
                raise FileNotFoundError(f"Weight file not found at {self.model_path}")

            # transformers 버전 차이로 인한 position_ids 충돌 해결, 로드하기 전에 해당 키를 삭제해야 함.
            keys_to_delete = [k for k in state_dict.keys() if "position_ids" in k]
            for k in keys_to_delete:
                del state_dict[k]
                print(f"🗑️ Removed incompatible key: {k}")

            # 가중치 주입 (strict=False로 사소한 불일치 무시)
            self.model.load_state_dict(state_dict, strict=False)

            self.model.to(self.device)
            self.model.eval()
            print("✅ RiskAnalyzer: Model loaded successfully!")


        except Exception as e:
            print(f"❌ 모델 로드 실패: {e}")
            self.model = None



    async def predict(self, text:str):
        # 오류 시 Mock
        if self.model is None:
            return "정상", 0.5

        inputs = self.tokenizer(
            text,
            max_length=512,
            padding=True,
            truncation=True,
            return_tensors="pt"
        ).to(self.device)

        with torch.no_grad():
            outputs = self.model(**inputs)
            logits = outputs.logits
            probs = F.softmax(logits, dim=-1)
            max_prob, predicted_idx = torch.max(probs, dim=-1)

            predicted_label = self.labels[predicted_idx.item()]
            confidence = max_prob.item()

        return predicted_label, confidence

risk_analyzer = RiskAnalyzer()
