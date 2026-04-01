package com.ssafy.a308.domain.oauth.entity;

import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import com.ssafy.a308.global.common.enums.OAuthProvider;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 사용자 인증 정보 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "oauth_accounts_tb",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_oauth_provider_pid", columnNames = {"provider", "provider_id"})
        })
public class OAuthAccount extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "oauth_accounts_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_fk", nullable = false)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "provider")
    private OAuthProvider provider;

    @Column(name = "provider_id", length = 255)
    private String providerId;

    @Column(name = "provider_email", length = 255)
    private String providerEmail;

    @Builder
    private OAuthAccount(User user, OAuthProvider provider, String providerId, String providerEmail) {
        this.user = user;
        this.provider = provider;
        this.providerId = providerId;
        this.providerEmail = providerEmail;
    }

    public void updateEmail(String email) {
        this.providerEmail = email;
    }
}
