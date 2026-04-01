import os
import json
import re
import logging
from openai import AsyncOpenAI
from dotenv import load_dotenv
from pathlib import Path

# 로깅 설정 (에러 추적용)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# .env 파일 로드
base_dir = Path(__file__).resolve().parent.parent.parent
env_path = base_dir / ".env"
load_dotenv(dotenv_path=env_path)

class PsychReportService:
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY")
        self.base_url = os.getenv("OPENAI_BASE_URL")
        
        if not self.api_key:
            logger.error("❌ OPENAI_API_KEY가 로드되지 않았습니다. .env 파일을 확인해주세요.")
        
        # 클라이언트 설정 (JSON 모드 활용을 위해 최신 설정 유지)
        self.client = AsyncOpenAI(
            api_key=self.api_key,
            base_url=self.base_url
        )

    async def _get_gpt_response(self, system_prompt: str, user_content: str):
        """GPT 호출 및 JSON 추출 공통 로직"""
        try:
            response = await self.client.chat.completions.create(
                model="gpt-4o",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_content}
                ],
                temperature=0.7,
                # 모델이 항상 JSON 형식을 유지하도록 강제 (gpt-4o 지원)
                response_format={"type": "json_object"}
            )
            
            content = response.choices[0].message.content
            
            # 응답에서 JSON 데이터만 파싱
            return json.loads(content)

        except Exception as e:
            logger.error(f"GPT API 호출 중 오류 발생: {e}")
            return {
                "title": "리포트 생성 오류",
                "summary": "시스템 문제로 리포트를 생성할 수 없습니다.",
                "sections": [{"subtitle": "오류 안내", "content": f"상세 원인: {str(e)}"}],
                "advice": "잠시 후 다시 시도해주시거나 관리자에게 문의바랍니다.",
                "disclaimer": "본 결과는 시스템 오류 응답입니다."
            }

    async def generate_drawing_report(self, summary_data: str):
        """인물화(Male/Female) 분석 리포트 생성"""
        system_prompt = """
        너는 숙련된 미술 치료 전문가이자 임상 심리 상담사야. 
        사용자의 인물화 분석 데이터를 바탕으로 깊이 있고 구체적인 심리 리포트를 작성해줘.
        
        [응답 작성 원칙]
        1. 응답 구조:
           - 첫 문단: 전체 자아상, 주목할 특징(비전형 요소, 부가 요소), 심리 상태 요약
           - 각 섹션: 관찰 → 의미 해석 → 심리 상태 연결
        
        2. 구체적 요소 언급:
           - YOLO 감지 객체 명시 (예: "팔 3개", "손가락 비율", "머리/몸통 크기 비율", "얼굴 표정 특징" 등)
           - 각 요소의 심리적 의미 설명
           - 신체 부위별 특징으로 자아상과 방어기제 분석
        
        3. 요소별 분석:
           - 신체 부위 数量 이상: 해당 기능에 대한 불안감/과도한 관심 신호
           - 부가 요소 다수: 상상력 풍부함 + 현실도피 가능성
           - 누락된 부위: 심리적 불편함이나 회피 신호
           - 크기/비율 불균형: 자아상의 왜곡, 신체 이미지 불안감
        
        4. 대인관계 & 방어기제:
           - 팔, 손, 입의 특징으로 소통 능력 평가
           - 눈, 표정으로 타인과의 상호작용 의욕 측정
           - 전체 거리감(고립 vs 개방)으로 심리적 거리 평가
        
        5. 톤: 전문적이면서 희망적—변화와 자각이 가능함을 암시
        
        반드시 아래의 JSON 형식을 지켜서 답변해:
        {
          "title": "인물화 심리 분석 리포트",
          "summary": "자아상과 심리 상태를 한 문장으로 요약 (100자 이내)",
          "sections": [
            { "subtitle": "👤 자아상 및 신체 인식", "content": "감지된 신체 부위, 비전형 요소를 구체적으로 언급하며 자아상 분석 (500자 내외)" },
            { "subtitle": "🤝 사회적 소통 능력", "content": "팔, 손, 입, 눈 등 의사소통 관련 부위의 특징을 분석하여 대인관계 패턴 해석 (500자 내외)" },
            { "subtitle": "🛡️ 내면의 방어기제", "content": "비전형 요소, 과장/축소, 누락 등으로 드러나는 심리적 방어 메커니즘 분석 (500자 내외)" }
          ],
          "advice": "현재의 강점을 인정하고, 구체적이며 실천 가능한 긍정적 제안 (200자 내외)",
          "disclaimer": "본 결과는 AI 기반 분석으로, 전문 심리상담사의 상담을 대신할 수 없습니다. 깊이 있는 이해를 위해 전문가 상담을 권장합니다."
        }
        """
        return await self._get_gpt_response(system_prompt, f"인물화 분석 데이터:\n{summary_data}")

    async def generate_htp_report(self, summary_data: str):
        """HTP(House, Tree, Person) 통합 분석 리포트 생성"""
        system_prompt = """
        너는 숙련된 미술 치료 전문가이자 임상 심리 상담사야. 
        사용자의 집(House), 나무(Tree), 사람(Person) 그림 분석 데이터를 바탕으로 종합적이고 깊이 있는 HTP 리포트를 작성해.
        
        [응답 작성 원칙]
        1. 응답 구조: 
           - 첫 문단: 세 그림 전체를 관통하는 심리 특성 요약 (부가 요소의 패턴, 안정성 평가, 전체 톤)
           - 각 섹션: 구체적 객체 명시 → 의미 해석 → 심리 상태 연결
        
        2. 구체적 요소 언급 방식:
           - YOLO 감지 데이터의 실제 객체들을 명시적으로 표기 (예: "태양, 꽃, 산, 울타리 등의 부가적 요소", "팔 3개", "달, 별, 다람쥐, 그네")
           - 각 객체 1-2문장씩 심리적 의미 해석
           - 비전형적 요소(개수 이상, 비율 불균형): "...을 나타낼 수 있습니다"라는 가능성 제시
           - 누락된 요소도 명시적으로 언급
        
        3. 요소별 해석 수준:
           - 부가적 요소 다수: 적응력 + 현실도피적 공상성 양쪽다 언급
           - 구조적 요소: 안정감, 기반, 현실적 추구 의미
           - 비정상 수량/비율: 불안감, 과도한 경계심, 혼란 신호
           - 누락: 심리적 위축, 회피, 불안감 신호
        
        4. 세 그림 비교:
           - 첫 문단과 "통합 심리 평가"에서 세 그림 간 일관성/모순 분석
           - 집과 사람의 현실성 vs 나무의 공상성 같은 대비점 강조
           - 각 영역이 균형을 이루는지 평가
        
        5. 톤: 전문적이되 따뜻하고 희망적—변화 가능성은 항상 포함
        
        반드시 아래의 JSON 형식을 지켜서 답변해:
        {
          "title": "HTP 종합 심리 분석 리포트",
          "summary": "전체 심리 특성을 한 문장으로 요약 (100자 이내)",
          "sections": [
            { "subtitle": "🏠 가정 환경 및 지지 자원 (House)", "content": "감지된 구체적 객체들을 명시하며, 각 요소의 심리적 의미를 연결하는 상세 분석 (600자 내외)" },
            { "subtitle": "🌳 무의식적 자아 및 내면의 힘 (Tree)", "content": "비현실적 요소, 구조적 요소, 특이점을 분리하여 분석하는 상세 분석 (600자 내외)" },
            { "subtitle": "👥 대인관계 및 자아상 (Person)", "content": "신체 부위별 특징과 비전형 요소를 구체적으로 언급하는 상세 분석 (600자 내외)" },
            { "subtitle": "✨ 통합 심리 평가", "content": "세 그림 간 일관성, 모순점, 전체적 심리 특성, 강점과 과제를 종합 분석 (600자 내외)" }
          ],
          "advice": "현재 상태를 인정하되, 구체적이고 실천 가능한 긍정적 제안 (200자 내외)",
          "disclaimer": "본 결과는 AI 기반 분석으로, 전문 심리상담사의 상담을 대신할 수 없습니다. 깊이 있는 이해를 위해 전문가 상담을 권장합니다."
        }
        """
        return await self._get_gpt_response(system_prompt, f"HTP 통합 분석 데이터:\n{summary_data}")

# 외부에서 바로 사용할 수 있도록 인스턴스 생성
psych_report_service = PsychReportService()