package com.ssafy.a308.domain.record.service;

import com.ssafy.a308.domain.counseling.dto.response.CounselingDiaryResponse;
import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.repository.CounselingRepository;
import com.ssafy.a308.domain.counseling.repository.UserCounselingRepository;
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
@Transactional(readOnly = true)
public class CounselingDiaryQueryService {

    private final CounselingRepository counselingRepository;
    private final CounselingDiaryRepository counselingDiaryRepository;
    private final UserCounselingRepository userCounselingRepository;
    private final YouthProfileRepository youthProfileRepository;

//  소감문 조회
    public CounselingDiaryResponse getYouthDiary(Long counselingId, Long userId, UserRole role) {

        validateYouthRole(role);

        Counseling counseling = getCounselingOrThrow(counselingId);
        YouthProfile youth = getYouthProfileOrThrow(userId);

        validateParticipantOrThrow(counselingId, youth.getId());

        return counselingDiaryRepository.findByCounselingIdAndYouthId(counselingId, youth.getId())
                .map(diary -> toResponse(counseling, diary))
                .orElseGet(() -> emptyResponse(counseling));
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

    private Counseling getCounselingOrThrow(Long counselingId) {
        return counselingRepository.findById(counselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOT_FOUND));
    }

    private YouthProfile getYouthProfileOrThrow(Long userId) {
        return youthProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_PROFILE_NOT_FOUND));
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

    private CounselingDiaryResponse emptyResponse(Counseling counseling) {
        return CounselingDiaryResponse.empty(
                counseling.getId(),
                counseling.getTitle(),
                counseling.getDate()
        );
    }
}
