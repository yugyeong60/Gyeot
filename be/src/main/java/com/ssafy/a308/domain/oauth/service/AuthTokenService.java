package com.ssafy.a308.domain.oauth.service;

import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import com.ssafy.a308.global.security.jwt.JwtProvider;
import io.jsonwebtoken.Claims;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Map;

@Service
@RequiredArgsConstructor
public class AuthTokenService {

    private final JwtProvider jwtProvider;
    private final UserRepository userRepository;

    public String reissueAccessToken(String refreshToken, long accessMaxAgeSeconds) {
        // refresh token 검증 실패 > 인증 실패
        if (!StringUtils.hasText(refreshToken) || !jwtProvider.isValid(refreshToken)) {
            throw new CustomException(ErrorCode.AUTH_UNAUTHORIZED);
        }

        Claims claims = jwtProvider.parseClaims(refreshToken);
        Object userIdObj = claims.get("userId");
        if (userIdObj == null) {
            throw new CustomException(ErrorCode.AUTH_UNAUTHORIZED);
        }

        Long userId = ((Number) userIdObj).longValue();

        User user = userRepository.findById(userId)
                // 토큰의 주체가 유효하지 않음 > 401 (NOT_FOUND도 가능할듯 ?)
                .orElseThrow(() -> new CustomException(ErrorCode.AUTH_UNAUTHORIZED));

        return jwtProvider.createToken(
                Map.of(
                        "userId", userId,
                        "role", user.getRole().name(),
                        "status", user.getStatus().name()
                ),
                accessMaxAgeSeconds
        );
    }
}
