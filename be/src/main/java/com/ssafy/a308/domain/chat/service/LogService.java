package com.ssafy.a308.domain.chat.service;

import com.ssafy.a308.domain.chat.dto.response.ChatHistoryResponse;
import com.ssafy.a308.domain.chat.entity.ChatMessage;
import com.ssafy.a308.domain.chat.entity.ChatRole;
import com.ssafy.a308.domain.chat.entity.ChatSession;
import com.ssafy.a308.domain.chat.repository.ChatbotRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class LogService {

    private final ChatbotRepository chatbotRepository;
    private final RedisChatbotService redisChatbotService;

    @Transactional
    public void saveUserMessage(ChatSession session, String userContent, Long userId ) {
        try {
            ChatMessage userMsg = ChatMessage.builder()
                    .chatSession(session)
                    .role(ChatRole.USER)
                    .content(userContent)
                    .build();
            chatbotRepository.save(userMsg);

            ChatHistoryResponse redisDto = ChatHistoryResponse.builder()
                    .messageId(userMsg.getId())
                    .sessionId(session.getId())
                    .role(ChatRole.USER)
                    .content(userContent)
                    .createdAt(userMsg.getCreatedAt().toString())
                    .build();

            redisChatbotService.saveChatMessage(userId, redisDto);

        }catch (Exception e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

}
