package com.ssafy.a308.domain.counseling.signaling.handler;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.a308.domain.counseling.signaling.dto.SignalingMessage;
import com.ssafy.a308.domain.counseling.signaling.service.CounselingSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

@Component
@RequiredArgsConstructor
public class SignalingHandler extends TextWebSocketHandler {

    private final CounselingSessionService sessionService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    // 세션별 메타데이터 키
    private static final String COUNSELING_ID = "COUNSELING_ID";
    private static final String ROLE = "ROLE";

    @Override
    protected void handleTextMessage(
            WebSocketSession session,
            TextMessage message
    ) throws Exception {

        SignalingMessage msg = objectMapper.readValue(
                message.getPayload(),
                SignalingMessage.class
        );

        if ("JOIN".equals(msg.getType())) {
            // 세션에 저장 - 상담 유형 / 사용자 역할
            session.getAttributes().put(COUNSELING_ID, msg.getCounselingId());
            session.getAttributes().put(ROLE, msg.getRole());

            // redis에 join 위임
            sessionService.join(msg.getCounselingId(), msg.getRole());
        }

        if ("LEAVE".equals(msg.getType())) {
            // 정상적으로 퇴장 버튼을 누를 경우
            sessionService.leave(msg.getCounselingId(), msg.getRole());
        }
    }

    // 비정상 종료 처리
    @Override
    public void afterConnectionClosed(
            WebSocketSession session,
            CloseStatus status
    ) {
        Object counselingId = session.getAttributes().get(COUNSELING_ID);
        Object role = session.getAttributes().get(ROLE);

        if (counselingId != null && role != null) {
            // 브라우저 꺼지면 자동 leave 처리!
            sessionService.leave(
                    (Long) counselingId,
                    (String) role
            );
        }
    }
}
