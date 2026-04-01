from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from app.services.yolo_service import yolo_service
from app.services.report_service import report_service
from app.services.psych_report_service import psych_report_service
from PIL import Image
import io

router = APIRouter()

@router.post("/analyze-htp")
async def analyze_htp(
    house_image: UploadFile = File(...),
    tree_image: UploadFile = File(...),
    person_image: UploadFile = File(...),
    person_gender: str = Form(None, description="MAN/WOMAN or male/female (optional)")
):
    """
    HTP(House, Tree, Person) 그림 3장을 한 번에 분석하여 종합 심리 리포트를 반환합니다.
    """


    try:
        # 1. 이미지 읽기 및 변환
        house_img_data = await house_image.read()
        tree_img_data = await tree_image.read()
        person_img_data = await person_image.read()

        img_house = Image.open(io.BytesIO(house_img_data))
        img_tree = Image.open(io.BytesIO(tree_img_data))
        img_person = Image.open(io.BytesIO(person_img_data))

        # 2. YOLO 분석 실행
        # 집 분석
        house_results = await yolo_service.predict(img_house, "house")
        house_summary = report_service.get_analysis_data(house_results, img_house.width, img_house.height)

        # 나무 분석
        tree_results = await yolo_service.predict(img_tree, "tree")
        tree_summary = report_service.get_analysis_data(tree_results, img_tree.width, img_tree.height)

        # 사람 분석 (성별 파라미터 수신 시 매핑 적용)
        if person_gender is not None:
            lower = person_gender.lower()
            if lower in ['male', 'man']:
                person_model = 'male'
                display_gender = 'MAN'
            elif lower in ['female', 'woman']:
                person_model = 'female'
                display_gender = 'WOMAN'
            else:
                raise HTTPException(status_code=400, detail="person_gender must be MAN/WOMAN or male/female")
        else:
            person_model = 'male'
            display_gender = None

        person_results = await yolo_service.predict(img_person, person_model)
        person_summary = report_service.get_analysis_data(person_results, img_person.width, img_person.height) 

        # 3. 데이터 종합
        person_header = f"[Person({display_gender}) 분석 결과]" if display_gender else "[Person 분석 결과]"

        combined_summary = f"""
        [House 분석 결과]
        {house_summary}

        [Tree 분석 결과]
        {tree_summary}

        {person_header}
        {person_summary}
        """

        # 4. GPT 종합 리포트 생성
        final_report = await psych_report_service.generate_htp_report(combined_summary)

        return {
            "status": "success",
            "analysis_summary": combined_summary,
            "psychological_report": final_report
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"HTP 분석 중 오류 발생: {str(e)}")
