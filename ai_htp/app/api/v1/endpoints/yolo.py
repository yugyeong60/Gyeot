from fastapi import APIRouter, File, UploadFile, HTTPException, Path
from app.services.yolo_service import yolo_service
from app.services.report_service import report_service
from app.services.psych_report_service import psych_report_service # 추가된 서비스
from PIL import Image
import io

router = APIRouter()

# 기존 detect_image 코드는 생략...

@router.post("/analyze-drawing/{model_type}")
async def analyze_drawing_with_gpt(
    model_type: str = Path(..., description="house, tree, male, female 중 선택"),
    file: UploadFile = File(...)
):
    """
    그림을 분석하여 YOLO 결과와 GPT 심리 리포트를 동시에 반환합니다.
    """
    if model_type not in ["house", "tree", "male", "female"]:
        raise HTTPException(status_code=400, detail="유효하지 않은 모델 타입입니다.")

    try:
        # 1. 이미지 읽기
        contents = await file.read()
        image = Image.open(io.BytesIO(contents))

        # 2. YOLO 분석 (객체 추출)
        yolo_results = await yolo_service.predict(image, model_type)
        
        # 3. GPT용 데이터 가공 (ReportService 활용)
        # 이미지 크기 정보를 함께 넘겨 크기/위치 분석을 수행합니다.
        summary_for_gpt = report_service.get_analysis_data(
            yolo_results, 
            img_width=image.width, 
            img_height=image.height
        )
        
        # 4. GPT API 호출 (PsychReportService 활용)
        # 가공된 텍스트를 GPT에게 던져 리포트를 생성합니다.
        final_report = await psych_report_service.generate_drawing_report(summary_for_gpt)
        
        return {
            "status": "success",
            "model_used": model_type,
            "detected_objects": yolo_results,
            "analysis_summary": summary_for_gpt, # GPT가 참고한 날것의 데이터
            "psychological_report": final_report  # GPT가 생성한 최종 장문 리포트!
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"전체 분석 프로세스 중 오류 발생: {str(e)}")