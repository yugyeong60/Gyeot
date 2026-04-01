package com.ssafy.a308.domain.oauth.controller;

import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.OAuthProvider;
import com.ssafy.a308.global.common.exception.CustomException;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.view.RedirectView;


@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
public class AuthController {

//    OAuth 인증 시작
    @Operation(
            summary = "소셜 로그인 인증 시작",
            description = "지정한 소셜 로그인 제공자(provider)에 따라 OAuth2 인증 페이지로 리다이렉트합니다."
    )
    @GetMapping("/authorization/{provider}")
    public RedirectView authorization(@PathVariable String provider) {

        OAuthProvider p = parseProvider(provider); // 검증용 (변수 p는 “검증 통과” 의미)
        // Spring Security 기본 OAuth 시작 URL로 리다이렉트
        return new RedirectView("/oauth2/authorization/" + p.name().toLowerCase());
    }

    private OAuthProvider parseProvider(String provider) {
        try {
            return OAuthProvider.valueOf(provider.toUpperCase());
        } catch (Exception e) {
            throw new CustomException(ErrorCode.BAD_REQUEST); // 메시지 필요하면 ErrorCode 확장 추천
        }
    }
}