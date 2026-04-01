package com.ssafy.a308.domain.record.service;

import com.ssafy.a308.domain.counseling.dto.response.CounselingDiaryResponse;
import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.repository.CounselingRepository;
import com.ssafy.a308.domain.counseling.repository.UserCounselingRepository;
import com.ssafy.a308.domain.record.dto.request.CounselingDiaryCreateRequest;
import com.ssafy.a308.domain.record.dto.request.CounselingDiaryUpdateRequest;
import com.ssafy.a308.domain.record.entity.CounselingDiary;
import com.ssafy.a308.domain.record.repository.CounselingDiaryRepository;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.domain.youth.repository.YouthProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class CounselingDiaryCommandService {

    private final CounselingRepository counselingRepository;
    private final CounselingDiaryRepository counselingDiaryRepository;
    private final UserCounselingRepository userCounselingRepository;
    private final YouthProfileRepository youthProfileRepository;

//    소감문 생성
    public CounselingDiaryResponse createYouthDiary(Long counselingId, Long userId, UserRole role,
                                                    CounselingDiaryCreateRequest request) {

//        창소년만
        validateYouthRole(role);

//        프로필 조회
        Counseling counseling = getCounselingOrThrow(counselingId);
        YouthProfile youth = getYouthProfileOrThrow(userId);

//        상담 참여자 검증
        validateParticipantOrThrow(counselingId, youth.getId());
//        중복 작성 방지
        validateDiaryNotExistsOrThrow(counselingId, youth.getId());

        CounselingDiary saved = saveDiary(counseling, youth, request.getRecord());

        return toResponse(counseling, saved);
    }

//    소감문 수정
    public CounselingDiaryResponse updateYouthDiary(Long counselingId, Long userId, UserRole role,
                                                    CounselingDiaryUpdateRequest request) {
//        창소년만
        validateYouthRole(role);

//        프로필 조회
        Counseling counseling = getCounselingOrThrow(counselingId);
        YouthProfile youth = getYouthProfileOrThrow(userId);

//        상담 참여자 검증
        validateParticipantOrThrow(counselingId, youth.getId());

        CounselingDiary diary = getDiaryOrThrow(counselingId, youth.getId());
        applyDiaryUpdate(diary, request);
        return toResponse(counseling, diary);
    }

    private void validateYouthRole(UserRole role) {
        if (role != UserRole.YOUTH) {
            throw new CustomException(ErrorCode.YOUTH_ONLY);
        }
    }

    private void validateParticipantOrThrow(Long counselingId, Long youthId) {
        boolean isParticipant = userCounselingRepository.existsByCounselingIdAndYouthId(counselingId, youthId);
        if (!isParticipant) {
            throw new CustomException(ErrorCode.COUNSELING_ACCESS_FORBIDDEN);
        }
    }

    private void validateDiaryNotExistsOrThrow(Long counselingId, Long youthId) {
        if (counselingDiaryRepository.existsByCounselingIdAndYouthId(counselingId, youthId)) {
            throw new CustomException(ErrorCode.COUNSELING_DIARY_ALREADY_EXISTS);
        }
    }

    private Counseling getCounselingOrThrow(Long counselingId) {
        return counselingRepository.findById(counselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOT_FOUND));
    }

    private YouthProfile getYouthProfileOrThrow(Long userId) {
        return youthProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_PROFILE_NOT_FOUND));
    }

    private CounselingDiary getDiaryOrThrow(Long counselingId, Long youthId) {
        return counselingDiaryRepository.findByCounselingIdAndYouthId(counselingId, youthId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_DIARY_NOT_FOUND));
    }

    private CounselingDiary saveDiary(Counseling counseling, YouthProfile youth, String record) {
        CounselingDiary diary = CounselingDiary.builder()
                .counseling(counseling)
                .youth(youth)
                .record(record)
                .build();
        return counselingDiaryRepository.save(diary);
    }

    private void applyDiaryUpdate(CounselingDiary diary, CounselingDiaryUpdateRequest request) {
        if (request.getRecord() != null) {
            diary.updateRecord(request.getRecord());
        }
    }

    private CounselingDiaryResponse toResponse(Counseling counseling, CounselingDiary diary) {
        return CounselingDiaryResponse.builder()
                .counselingId(counseling.getId())
                .title(counseling.getTitle())
                .date(counseling.getDate())
                .record(diary.getRecord())
                .createdAt(diary.getCreatedAt())
                .updatedAt(diary.getUpdatedAt())
                .build();
    }
}
