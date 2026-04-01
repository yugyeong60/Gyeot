from fastapi import APIRouter, HTTPException
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat_service import chat_service
import urllib.parse
from fastapi.responses import StreamingResponse     # 2. StreamingResponse 추가
from pydantic import BaseModel

router = APIRouter()


@router.post("/message/stream", response_model=ChatResponse)
async def chat_stream(request: ChatRequest):
    try:
        metadata, stream_generator = await chat_service.generate_response_stream(
            user_id=request.user_id,
            message=request.message,
            currents=request.currents,
            signal=request.signal,
        )
        encoded_label = urllib.parse.quote(metadata["label"])

        headers = {
            "X-Chat-Label": encoded_label,      
            "X-Chat-Action": metadata["action"] 
        }


        return StreamingResponse(
            stream_generator,      
            media_type="text/plain",
            headers=headers       
        )

    except Exception as e:
        print(f"Error processing chat: {e}")
        raise HTTPException(status_code=500, detail=str(e))




@router.post("/message", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        result = await chat_service.generate_response(
            user_id=request.user_id,
            message=request.message,
            currents=request.currents,
            signal=request.signal,
        )
        return ChatResponse(
            reply=result["reply"],
            label=result["label"],
            action=result["action"],
        )
    except Exception as e:
        print(f"Error processing chat: {e}")
        raise HTTPException(status_code=500, detail="Error processing chat")