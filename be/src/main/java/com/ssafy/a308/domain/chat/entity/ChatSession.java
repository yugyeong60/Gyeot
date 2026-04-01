package com.ssafy.a308.domain.chat.entity;

import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 챗봇 채팅 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "chat_session_tb")
public class ChatSession extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "chat_session_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "youth_fk", nullable = false)
    private YouthProfile youth;

    @Column(name = "title", length = 255)
    private String title;

    @Builder
    public ChatSession(YouthProfile youth, String title) {
        this.youth = youth;
        this.title = title;
    }
}
