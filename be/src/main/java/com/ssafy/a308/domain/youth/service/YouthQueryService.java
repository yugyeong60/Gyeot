package com.ssafy.a308.domain.youth.service;

import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.domain.youth.dto.response.YouthInfoResponse;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.domain.youth.repository.YouthProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.common.exception.CustomException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Transactional
public class YouthQueryService {

    private final YouthProfileRepository youthProfileRepository;
    private final UserRepository userRepository;

//    청소년 단일 조회 (청소년 본인)
    public YouthInfoResponse getMyYouthInfo(Long userId) {
        User user = findUser(userId);
        validateYouthRole(user);

        YouthProfile youth = youthProfileRepository.findByUserIdWithAvatar(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_PROFILE_NOT_FOUND));

        return YouthInfoResponse.fromEntity(youth);
    }


    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
    }

    private void validateYouthRole(User user) {
        if (user.getRole() != UserRole.YOUTH) {
            throw new CustomException(ErrorCode.YOUTH_ONLY);
        }
    }
}
