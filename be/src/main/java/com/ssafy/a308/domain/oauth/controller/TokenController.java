package com.ssafy.a308.domain.oauth.controller;

import com.ssafy.a308.domain.oauth.service.AuthTokenService;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.common.exception.CustomException;
import com.ssafy.a308.global.security.jwt.AuthCookieProperties;
import com.ssafy.a308.global.security.jwt.CookieUtil;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
public class TokenController {

    private final AuthCookieProperties cookieProps;
    private final AuthTokenService authTokenService;

    @Operation(
            summary = "액세스 토큰 재발급",
            description = "HttpOnly 쿠키에 저장된 Refresh Token을 검증하여 Access Token을 재발급하고, 새로운 Access Token을 쿠키에 다시 세팅합니다."
    )
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponseBody<Void>> refresh(HttpServletRequest request, HttpServletResponse response) {
        String refresh = resolveCookie(request, cookieProps.getRefreshName());

        // 쿠키가 없으면 재발급 자체가 불가능
        if (!StringUtils.hasText(refresh)) {
            throw new CustomException(ErrorCode.AUTH_UNAUTHORIZED);
        }

        String access = authTokenService.reissueAccessToken(refresh, cookieProps.getAccessMaxAgeSeconds());

//        cookie max-age 같은 HTTP 정책은 컨트롤러에서 처리
        CookieUtil.addHttpOnlyCookie(
                response,
                cookieProps.getAccessName(),
                access,
                cookieProps.getAccessMaxAgeSeconds(),
                cookieProps.isSecure(),
                cookieProps.getSameSite(),
                cookieProps.getDomain(),
                "/"
        );

        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.OK));
    }

    @Operation(
            summary = "로그아웃",
            description = "Access Token, Refresh Token 쿠키를 삭제하여 로그아웃 처리합니다."
    )
    @PostMapping("/logout")
    public ResponseEntity<ApiResponseBody<Void>> logout(HttpServletResponse response) {
        CookieUtil.deleteCookie(
                response,
                cookieProps.getAccessName(),
                cookieProps.isSecure(),
                cookieProps.getSameSite(),
                cookieProps.getDomain(),
                "/"
        );

        CookieUtil.deleteCookie(
                response,
                cookieProps.getRefreshName(),
                cookieProps.isSecure(),
                cookieProps.getSameSite(),
                cookieProps.getDomain(),
                "/auth/refresh"
        );

        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.OK));
    }

//    HTTP 요청 파싱 로직
    private String resolveCookie(HttpServletRequest request, String name) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) return null;
        for (Cookie c : cookies) {
            if (name.equals(c.getName())) return c.getValue();
        }
        return null;
    }
}
