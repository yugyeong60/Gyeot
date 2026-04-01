package com.ssafy.a308.domain.youth.service;

import com.ssafy.a308.domain.avatar.entity.Avatar;
import com.ssafy.a308.domain.avatar.repository.AvatarRepository;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.entity.UserStatus;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.domain.youth.dto.request.YouthInfoRequest;
import com.ssafy.a308.domain.youth.dto.request.YouthInfoUpdateRequest;
import com.ssafy.a308.domain.youth.dto.response.YouthInfoResponse;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.domain.youth.repository.YouthProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.common.exception.CustomException;
import com.ssafy.a308.global.security.jwt.JwtService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class YouthCommandService {

    private final UserRepository userRepository;
    private final YouthProfileRepository youthProfileRepository;
    private final AvatarRepository avatarRepository;
    private final JwtService jwtService;

//   청소년 추가 정보 기입
    @Transactional
    public void registerYouthInfo(Long userId, YouthInfoRequest request, HttpServletResponse response) {

        User user = findUser(userId);
        validateClientRole(user);

        Avatar avatar = findAvatar(request.getAvatarId());

        YouthProfile profile = upsertYouthProfile(userId, user, avatar, request);

        // (optional) 명확성을 위해 save 위치를 upsertYouthProfile 내부로 넣어도 되고, 여기 둬도 됨
        youthProfileRepository.save(profile);

        promoteToYouthActive(user);
        reissueAccessCookie(response, user);
    }

//    청소년 정보 수정
    @Transactional
    public YouthInfoResponse updateMyYouthInfo(Long userId, YouthInfoUpdateRequest request){

        User user = findUser(userId);
        validateYouthRole(user);

        YouthProfile youth = findYouthProfileByUserIdWithAvatar(userId);

        applyYouthProfileUpdates(youth, request);

        return YouthInfoResponse.fromEntity(youth);
    }

//    User 조회
    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
    }

//    Role 검증
    private void validateClientRole(User user) {
        if (user.getRole() != UserRole.CLIENT) {
            throw new CustomException(ErrorCode.USER_INVALID_ROLE);
        }
    }

    private void validateYouthRole(User user) {
        if (user.getRole() != UserRole.YOUTH) {
            throw new CustomException(ErrorCode.YOUTH_ONLY);
        }
    }

//    Avatar 조회
    private Avatar findAvatar(Long avatarId) {
        if (avatarId == null || avatarId <= 0) {
            throw new CustomException(ErrorCode.BAD_REQUEST);
        }

        return avatarRepository.findById(avatarId)
                .orElseThrow(() -> new CustomException(ErrorCode.AVATAR_NOT_FOUND));
    }

//    YouthProfile upsert (생성 or 조회 후 updateInfo 적용)
    private YouthProfile upsertYouthProfile(Long userId, User user, Avatar avatar, YouthInfoRequest request) {
        YouthProfile profile = youthProfileRepository.findByUserId(userId)
                .orElseGet(() -> createYouthProfile(user, avatar, request));

        profile.updateInfo(
                avatar,
                request.getNickname(),
                request.getAge(),
                request.getBirth(),
                request.getGender(),
                request.getCategory()
        );

        return profile;
    }

    private YouthProfile createYouthProfile(User user, Avatar avatar, YouthInfoRequest request) {
        return YouthProfile.create(
                user,
                avatar,
                request.getNickname(),
                request.getAge(),
                request.getBirth(),
                request.getGender(),
                request.getCategory()
        );
    }

//   YouthProfile 조회 (updateMyYouthInfo용)
    private YouthProfile findYouthProfileByUserIdWithAvatar(Long userId) {
        return youthProfileRepository.findByUserIdWithAvatar(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_PROFILE_NOT_FOUND));
    }

//    YouthProfile 부분 수정 적용
    private void applyYouthProfileUpdates(YouthProfile youth, YouthInfoUpdateRequest request) {

        Avatar avatar = findAvatar(request.getAvatarId());
        youth.updateProfile(
                request.getNickname(),
                request.getBirth(),
                request.getGender(),
                request.getCategory(),
                avatar
        );

        if (request.getBirth() != null) {
            youth.updateAgeFromBirth();
        }
    }

//   User role/status 변경
    private void promoteToYouthActive(User user) {
        user.changeRole(UserRole.YOUTH);
        user.changeStatus(UserStatus.ACTIVE);
        userRepository.save(user);
    }

//    토큰 재발급 + 쿠키 세팅
    private void reissueAccessCookie(HttpServletResponse response, User user) {
        jwtService.reissueAccessCookie(
                response,
                user.getId(),
                user.getRole().name(),
                user.getStatus().name()
        );
    }
}
