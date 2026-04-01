package com.ssafy.a308.domain.oauth.repository;

import com.ssafy.a308.domain.oauth.entity.OAuthAccount;
import com.ssafy.a308.global.common.enums.OAuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface OAuthAccountRepository extends JpaRepository<OAuthAccount, Long> {
    Optional<OAuthAccount> findByProviderAndProviderId(OAuthProvider provider, String providerId);
}
