package com.ssafy.a308.domain.user.service;


import com.ssafy.a308.domain.user.dto.response.AuthMeResponse;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthQueryService {

    private final UserRepository userRepository;

    public AuthMeResponse getMe(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        return AuthMeResponse.builder()
                .userId(user.getId())
                .role(user.getRole())
                .status(user.getStatus())
                .build();
    }
}
