from langchain_openai import ChatOpenAI
from app.core.config import settings
import logging

from app.services.vector_store import vector_store
from app.services.risk_analyzer import risk_analyzer
from langchain_core.messages import SystemMessage, HumanMessage

logger = logging.getLogger(__name__)

class ChatService:
    def __init__(self):
        logger.info("🚀 ChatService initializing...")

        # 모델 로드
        self.llm = ChatOpenAI(
            model="gpt-5-nano",
            api_key=settings.GMS_API_KEY,
            base_url=settings.GMS_BASE_URL,
            temperature=0.7,
            streaming = True,
        )


    async def generate_response_stream(self, user_id: str, message: str, currents: str, signal: str) -> dict:

        # 위험도 분석
        label, prob = await risk_analyzer.predict(message)
        logger.info(f"🧐 분석: [{label}] (Prob: {prob:.2f})")

        # 장기 기억 (과거 유사한 대화 검색)
        long_term_memory = vector_store.search(
            'history', message, k=2, filter_dict={"user_id": user_id}
        )

        system_content = f"""
        너는 청소년 심리전문 상담사야. 
        사용자의 현재 입력에 대해서만 답변해. 과거 대화는 맥락 파악용이야.

        [지침]
        - 절대 외부 도움 1393, 1388 언급 금지. 우리 서비스 "곁"만 언급.
        - 판단, 훈계, 조언 금지. 공감과 정서 반영 우선.
        - "왜?" 질문 금지.
        - 최대 3문장으로 간결하게 답변.
        - 상담이 필요하면 메뉴의 '상담 신청'이나 '곁 실시간 상담' 권유.

        [이전 대화 흐름 (참고만 할 것)]
        <history>
        {currents}
        </history>

        [관련된 과거 기억 (참고만 할 것)]
        <memory>
        {long_term_memory}
        </memory>
        
        위 <history>와 <memory>는 배경지식일 뿐이야. 
        사용자가 방금 말한 내용에 집중해서 답변해.
        """

        # 4. 상황별 추가 프롬프트 로직 (SystemMessage에 덧붙임)
        if signal == 'red':
            crisis_manual = vector_store.search('crisis', message, k=1)
            system_content += f"\n\n[긴급 상황 매뉴얼]\n{crisis_manual}\n즉시 안전을 확인하고 전문가 연결을 제안해."
            action = "true"
        elif signal == 'yellow':
            nudge_msg = vector_store.search('nudge', message, k=1)
            system_content += f"\n\n[권유 상황]\n사용자의 말에 공감한 뒤, 다음 내용을 자연스럽게 덧붙여: {nudge_msg}"
            action = "false"
        else: # Green
            general_manual = vector_store.search('general', message)
            system_content += f"\n\n[일상 대화 매뉴얼]\n{general_manual}\n다정하게 공감해줘."
            action = "false"
        

        messages = [
            SystemMessage(content=system_content),
            HumanMessage(content=message) # 사용자의 현재 발화만 따로 뺌
        ]

        full_response = ""

        metadata = {
            "label": label,
            "action": action
        }
        
        # 4. 스트리밍 제너레이터 정의 (나중에 실행될 것)
        async def response_stream():
            messages = [
                SystemMessage(content=system_content),
                HumanMessage(content=message)
            ]
            
            full_text = ""
            async for chunk in self.llm.astream(messages):
                content = chunk.content
                full_text += content
                yield content 
            
            vector_store.add_history(user_id, "user", message)
            vector_store.add_history(user_id, "bot", full_text)
        

        return metadata, response_stream()






chat_service = ChatService()