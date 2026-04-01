package com.ssafy.a308.domain.chat.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChatbotMessageResponse {
    private Long messageId;
    private Long sessionId;
    private String reply;
    private LocalDateTime createdAt;
    private String action;
}
