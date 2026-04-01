package com.ssafy.a308.domain.counselor.service;

import com.ssafy.a308.domain.counselor.dto.response.CounselorInfoResponse;
import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.domain.counselor.repository.CounselorProfileRepository;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.common.exception.CustomException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CounselorQueryService {

    private final CounselorProfileRepository counselorProfileRepository;
    private final UserRepository userRepository;

//    상담사 전체 조회
    @Transactional
    public List<CounselorInfoResponse> getCounselorList() {
        return counselorProfileRepository.findAll().stream()
                .map(CounselorInfoResponse::from)
                .toList();
    }

//    상담사 단일 조회 (상담사 본인)
    @Transactional
    public CounselorInfoResponse getMyCounselorInfo(Long userId) {
        User user = findUser(userId);
        validateCounselorRole(user);

        CounselorProfile profile = findCounselorProfileByUserId(userId);
        return CounselorInfoResponse.from(profile);
    }

//    상담사 단일 조회 (청소년 상담 신청 시)
    @Transactional
    public CounselorInfoResponse getCounselorProfile(Long userId, Long counselorId) {
        validateCounselorId(counselorId);

        User user = findUser(userId);
        validateYouthRole(user);

        CounselorProfile profile = findCounselorProfileById(counselorId);
        return CounselorInfoResponse.from(profile);
    }

//    Private methods (SRP 핵심)
    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
    }

    private void validateCounselorRole(User user) {
        if (user.getRole() != UserRole.COUNSELOR) {
            throw new CustomException(ErrorCode.USER_INVALID_ROLE);
        }
    }

    private void validateYouthRole(User user) {
        if (user.getRole() != UserRole.YOUTH) {
            throw new CustomException(ErrorCode.YOUTH_ONLY);
        }
    }

    private void validateCounselorId(Long counselorId) {
        if (counselorId == null || counselorId <= 0) {
            throw new CustomException(ErrorCode.COUNSELOR_INVALID_ID);
        }
    }

    private CounselorProfile findCounselorProfileByUserId(Long userId) {
        return counselorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_PROFILE_NOT_FOUND));
    }

    private CounselorProfile findCounselorProfileById(Long counselorId) {
        return counselorProfileRepository.findById(counselorId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_PROFILE_NOT_FOUND));
    }
}
