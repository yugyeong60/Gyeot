package com.ssafy.a308.global.security.jwt;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class JwtService {

    private final JwtProvider jwtProvider;
    private final AuthCookieProperties cookieProps;

    public void reissueAccessCookie(HttpServletResponse response, Long userId, String role, String status) {
        Map<String, Object> claims = new HashMap<>();
        claims.put("userId", userId);
        claims.put("role", role);
        claims.put("status", status);

        String accessToken = jwtProvider.createToken(claims, cookieProps.getAccessMaxAgeSeconds());

        CookieUtil.addHttpOnlyCookie(
                response,
                cookieProps.getAccessName(),
                accessToken,
                cookieProps.getAccessMaxAgeSeconds(),
                cookieProps.isSecure(),
                cookieProps.getSameSite(),
                cookieProps.getDomain(),
                "/"
        );
    }
}
