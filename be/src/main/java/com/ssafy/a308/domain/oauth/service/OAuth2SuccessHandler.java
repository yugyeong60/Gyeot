package com.ssafy.a308.domain.oauth.service;

import com.ssafy.a308.domain.oauth.service.OAuth2LoginFacade;
import com.ssafy.a308.global.common.enums.OAuthProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {

    private final OAuth2LoginFacade facade;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request,
                                        HttpServletResponse response,
                                        Authentication authentication) throws IOException {

        OAuth2AuthenticationToken token = (OAuth2AuthenticationToken) authentication;
        String registrationId = token.getAuthorizedClientRegistrationId(); // "google" / "kakao" / "naver" 꺼내기

        OAuthProvider provider = OAuthProvider.from(registrationId); //  enum 변환
        OAuth2User oAuth2User = token.getPrincipal(); // (소셜에서 받아온 사용자 정보)를 가져옴

        facade.handleSuccess(response, provider, oAuth2User);
    }
}
