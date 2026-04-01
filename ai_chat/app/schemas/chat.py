from pydantic import BaseModel, Field

class ChatRequest(BaseModel):
    user_id: int
    message: str
    currents: str
    signal: str

class ChatResponse(BaseModel):
    reply: str = Field(..., description="챗봇의 텍스트 답변")
    label: str = Field("정상", description="분석된 위험도 등급")
    action: str