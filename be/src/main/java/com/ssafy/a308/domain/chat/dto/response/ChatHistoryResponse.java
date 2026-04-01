package com.ssafy.a308.domain.chat.dto.response;

import com.ssafy.a308.domain.chat.entity.ChatRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@AllArgsConstructor
@Builder
@Data
@NoArgsConstructor
public class ChatHistoryResponse {
        private Long messageId;
        private Long sessionId;
        private ChatRole role;
        private String content;
        private String createdAt;
}
