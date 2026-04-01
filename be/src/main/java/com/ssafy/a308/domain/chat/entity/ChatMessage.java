package com.ssafy.a308.domain.chat.entity;

import com.ssafy.a308.global.common.base.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 챗봇 메시지 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "chat_message_tb")
public class ChatMessage extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "chat_message_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "chat_session_fk", nullable = false)
    private ChatSession chatSession;

    @Enumerated(EnumType.STRING)
    @Column(name = "role")
    private ChatRole role;

    @Column(name = "content", columnDefinition = "TEXT")
    private String content;

    @Builder
    public ChatMessage(ChatSession chatSession, ChatRole role, String content) {
        this.chatSession = chatSession;
        this.role = role;
        this.content = content;
    }
}
