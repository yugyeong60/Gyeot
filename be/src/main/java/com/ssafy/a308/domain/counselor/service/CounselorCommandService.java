package com.ssafy.a308.domain.counselor.service;

import com.ssafy.a308.domain.counselor.dto.request.CounselorInfoRequest;
import com.ssafy.a308.domain.counselor.dto.response.CounselorInfoResponse;
import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.domain.counselor.repository.CounselorProfileRepository;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.entity.UserStatus;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.common.exception.CustomException;
import com.ssafy.a308.global.infra.s3.S3Service;
import com.ssafy.a308.global.security.jwt.JwtService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CounselorCommandService {

    private final UserRepository userRepository;
    private final CounselorProfileRepository counselorProfileRepository;
    private final JwtService jwtService;

    private final S3Service s3Service;
    private static final String COUNSELOR_PROFILE_DIR = "counselor/profile";

    //    상담사 추가 정보 기입
    @Transactional
    public void registerCounselorInfo(
            Long userId,
            CounselorInfoRequest request,
            MultipartFile image,
            HttpServletResponse response
    ) {
        User user = findUser(userId);

        validateUserStatus(user);
        validateCounselorOnboardingRole(user);
        validateCounselorProfileNotExists(userId);

//        S3 업로드 (directory 방식)
        String url = uploadCounselorProfileImage(userId, image);

//        프로필 저장 (url 포함)
        CounselorProfile profile = createCounselorProfile(user, request, url);
        counselorProfileRepository.save(profile);

        activateCounselor(user);
        reissueAccessToken(response, user);
    }

//    상담사 정보 수정
    @Transactional
    public CounselorInfoResponse updateMyCounselorInfo(
            Long userId,
            CounselorInfoRequest request,
            MultipartFile image // null 가능
    ) {
        User user = findUser(userId);
        validateCounselorRole(user);

        CounselorProfile profile = findCounselorProfile(userId);

//        image가 들어오면 업로드 후 url 교체
        String url = profile.getUrl();
        if (image != null && !image.isEmpty()) {
            validateImageType(image);

//            새 이미지 업로드 후 url 갱신
            url = uploadCounselorProfileImage(userId, image);
        }

        updateProfileInfo(profile, request, url);

        return CounselorInfoResponse.from(profile);
    }

//    Private methods
    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
    }

    private CounselorProfile findCounselorProfile(Long userId) {
        return counselorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_PROFILE_NOT_FOUND));
    }

    private void validateUserStatus(User user) {
        if (user.getStatus() == UserStatus.BLOCKED) {
            throw new CustomException(ErrorCode.USER_BLOCKED);
        }
        if (user.getStatus() == UserStatus.DELETED) {
            throw new CustomException(ErrorCode.USER_DELETED);
        }
    }

//     온보딩은 CLIENT만 가능
    private void validateCounselorOnboardingRole(User user) {
        if (user.getRole() == UserRole.COUNSELOR) {
            throw new CustomException(ErrorCode.COUNSELOR_ALREADY_REGISTERED);
        }
        if (user.getRole() != UserRole.CLIENT) {
            throw new CustomException(ErrorCode.USER_INVALID_ROLE);
        }
    }

    private void validateCounselorRole(User user) {
        if (user.getRole() != UserRole.COUNSELOR) {
            throw new CustomException(ErrorCode.USER_INVALID_ROLE);
        }
    }

    private void validateCounselorProfileNotExists(Long userId) {
        if (counselorProfileRepository.findByUserId(userId).isPresent()) {
            throw new CustomException(ErrorCode.COUNSELOR_PROFILE_ALREADY_EXISTS);
        }
    }

    private CounselorProfile createCounselorProfile(
            User user,
            CounselorInfoRequest request,
            String url
    ) {
        return CounselorProfile.create(
                user,
                request.getName(),
                request.getNickname(),
                request.getQualificationCode(),
                url
        );
    }

    private void updateProfileInfo(
            CounselorProfile profile,
            CounselorInfoRequest request,
            String url
    ) {
        String name = request.getName() != null
                ? request.getName()
                : profile.getName();

        String nickname = request.getNickname() != null
                ? request.getNickname()
                : profile.getNickname();

        String qualificationCode = request.getQualificationCode() != null
                ? request.getQualificationCode()
                : profile.getQualificationCode();

        profile.updateInfo(name, nickname, qualificationCode, url);
    }

    private void activateCounselor(User user) {
        user.changeRole(UserRole.COUNSELOR);
        user.changeStatus(UserStatus.ACTIVE);
        userRepository.save(user);
    }

    private void reissueAccessToken(
            HttpServletResponse response,
            User user
    ) {
        jwtService.reissueAccessCookie(
                response,
                user.getId(),
                user.getRole().name(),
                user.getStatus().name()
        );
    }

    private String uploadCounselorProfileImage(Long userId, MultipartFile image) {
        String directory = COUNSELOR_PROFILE_DIR + "/" + userId;
        return s3Service.uploadFile(image, directory);
    }

    private void validateImageType(MultipartFile image) {
        String contentType = image.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            // 너희 에러코드 있으면 바꾸기 추천: INVALID_IMAGE_TYPE
            throw new CustomException(ErrorCode.BAD_REQUEST);
        }
    }
}
