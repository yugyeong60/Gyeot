import os
import torch
import yolov5
from PIL import Image
import pandas as pd
import functools

# --- [최종 해결책] PyTorch 2.6+ 로드 옵션 강제 패치 ---
# yolov5 라이브러리 내부에서 사용하는 torch.load가 weights_only=True를 쓰지 못하도록 가로챕니다.
real_torch_load = torch.load

def patched_torch_load(*args, **kwargs):
    # weights_only 인자가 들어오면 무조건 False로 바꿔서 로드합니다.
    kwargs['weights_only'] = False
    return real_torch_load(*args, **kwargs)

# torch.load를 우리가 만든 패치 함수로 교체합니다.
torch.load = patched_torch_load
print("🛠️ PyTorch load security has been patched for YOLOv5 compatibility.")
# --------------------------------------------------

class YOLOService:
    def __init__(self):
        self.base_path = os.path.join(os.getcwd(), "weights", "yolo")
        self.models = {}

    def get_model(self, model_type: str):
        if model_type not in self.models:
            file_name = f"{model_type}_best.pt"
            model_path = os.path.join(self.base_path, file_name)
            
            if os.path.exists(model_path):
                print(f"🚀 Loading YOLOv5 model: {model_path}")
                # 이제 패치된 torch.load 덕분에 에러 없이 로드됩니다.
                self.models[model_type] = yolov5.load(model_path)
            else:
                raise FileNotFoundError(f"모델 파일을 찾을 수 없습니다: {model_path}")
                
        return self.models[model_type]

    async def predict(self, image: Image.Image, model_type: str):
        model = self.get_model(model_type)
        results = model(image)
        # 결과를 dict 리스트로 반환하되 좌표 정보(xmin, ymin, xmax, ymax)는 제거합니다.
        records = results.pandas().xyxy[0].to_dict(orient="records")
        coord_keys = {'xmin', 'ymin', 'xmax', 'ymax'}
        cleaned = [{k: v for k, v in r.items() if k not in coord_keys} for r in records]
        return cleaned

yolo_service = YOLOService()