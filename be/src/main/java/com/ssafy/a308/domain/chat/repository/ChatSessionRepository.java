package com.ssafy.a308.domain.chat.repository;

import com.ssafy.a308.domain.chat.entity.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ChatSessionRepository extends JpaRepository<ChatSession, Long> {
    Optional<ChatSession> findTopByYouth_User_IdOrderByCreatedAtDesc(Long userId);
}
