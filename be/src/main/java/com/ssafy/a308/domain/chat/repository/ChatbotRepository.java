package com.ssafy.a308.domain.chat.repository;

import com.ssafy.a308.domain.chat.entity.ChatMessage;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChatbotRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findTop20ByChatSession_IdOrderByCreatedAtDesc(Long sessionId);

    List<ChatMessage> findByChatSession_IdOrderByCreatedAtDesc(Long sessionId, Pageable pageable);
}
