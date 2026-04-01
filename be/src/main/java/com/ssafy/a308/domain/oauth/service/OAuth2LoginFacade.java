package com.ssafy.a308.domain.oauth.service;

import com.ssafy.a308.domain.oauth.entity.OAuthAccount;
import com.ssafy.a308.domain.oauth.repository.OAuthAccountRepository;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.entity.UserStatus;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.global.common.enums.OAuthProvider;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.security.jwt.AuthCookieProperties;
import com.ssafy.a308.global.security.jwt.CookieUtil;
import com.ssafy.a308.global.security.jwt.JwtProvider;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j; // 로깅 라이브러리 추가
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.util.Map;

@Slf4j // 로그 출력을 위해 어노테이션 추가
@Service
@RequiredArgsConstructor
public class OAuth2LoginFacade {

    private final OAuthAccountRepository oAuthAccountRepository;
    private final UserRepository userRepository;

    private final JwtProvider jwtProvider;
    private final AuthCookieProperties cookieProps;

    @Value("${app.auth.redirect.after-login}")
    private String baseRedirectUrl;

    @Transactional
    public void handleSuccess(HttpServletResponse response,
                              OAuthProvider provider,
                              org.springframework.security.oauth2.core.user.OAuth2User oAuth2User) throws IOException {

        OAuthUserInfo userInfo = switch (provider) {
            case GOOGLE -> new GoogleUserInfo(oAuth2User.getAttributes());
            case KAKAO  -> new KakaoUserInfo(oAuth2User.getAttributes());
            case NAVER  -> new NaverUserInfo(oAuth2User.getAttributes());
        };

        User user = findOrCreateUser(userInfo);

        try {
            issueCookiesAndRedirect(response, user);
        } catch (IOException e) {
            log.error("❌ OAuth2 로그인 성공 후 처리 중 에러 발생: {}", e.getMessage());
            try {
                response.sendError(500);
            } catch (IOException ignored) {}
        }
    }

    @Transactional
    protected User findOrCreateUser(OAuthUserInfo userInfo) {
        return oAuthAccountRepository
                .findByProviderAndProviderId(userInfo.provider(), userInfo.providerUserId())
                .map(acc -> {
                    if (userInfo.email() != null) acc.updateEmail(userInfo.email());
                    return acc.getUser();
                })
                .orElseGet(() -> {
                    User newUser = userRepository.save(
                            User.builder()
                                    .role(UserRole.CLIENT)
                                    .status(UserStatus.PENDING)
                                    .build()
                    );

                    oAuthAccountRepository.save(
                            OAuthAccount.builder()
                                    .provider(userInfo.provider())
                                    .providerId(userInfo.providerUserId())
                                    .providerEmail(userInfo.email())
                                    .user(newUser)
                                    .build()
                    );

                    return newUser;
                });
    }

    private void issueCookiesAndRedirect(HttpServletResponse response, User user) throws IOException {
        String access = jwtProvider.createToken(
                Map.of(
                        "userId", user.getId(),
                        "role", user.getRole() == null ? "CLIENT" : user.getRole().name(),
                        "status", user.getStatus() == null ? "PENDING" : user.getStatus().name()
                ),
                cookieProps.getAccessMaxAgeSeconds()
        );

        String refresh = jwtProvider.createToken(
                Map.of("userId", user.getId(), "type", "refresh"),
                cookieProps.getRefreshMaxAgeSeconds()
        );

        // 쿠키 설정
        CookieUtil.addHttpOnlyCookie(response, cookieProps.getAccessName(), access,
                cookieProps.getAccessMaxAgeSeconds(),
                cookieProps.isSecure(), cookieProps.getSameSite(), cookieProps.getDomain(), "/");

        CookieUtil.addHttpOnlyCookie(response, cookieProps.getRefreshName(), refresh,
                cookieProps.getRefreshMaxAgeSeconds(),
                cookieProps.isSecure(), cookieProps.getSameSite(), cookieProps.getDomain(), "/auth/refresh");

        // 🚀 로그 출력 및 리다이렉트
        String path = determineRedirectPath(user.getRole());
        String finalUrl = baseRedirectUrl + path;

        log.info("----------------------------------------------------");
        log.info("✨ OAuth2 로그인 성공 리포트");
        log.info("👤 User ID    : {}", user.getId());
        log.info("🎭 Role       : {}", user.getRole());
        log.info("🚥 Status     : {}", user.getStatus());
        log.info("🔗 Redirect To: {}", finalUrl);
        log.info("----------------------------------------------------");

        response.sendRedirect(finalUrl);
    }

    private String buildRedirectUrl(UserRole role) {
        String path = determineRedirectPath(role);
        return baseRedirectUrl + path;
    }

    private String determineRedirectPath(UserRole role) {
        if (role == null || role == UserRole.CLIENT) {
            return "/auth/role";
        }

        return switch (role) {
            case YOUTH, COUNSELOR -> "/";
            default -> "/auth/role";
        };
    }
}