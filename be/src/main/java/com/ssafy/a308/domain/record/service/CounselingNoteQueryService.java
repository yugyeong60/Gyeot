package com.ssafy.a308.domain.record.service;

import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.domain.counselor.repository.CounselorProfileRepository;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteDetailResponse;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteListResponse;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteResponse;
import com.ssafy.a308.domain.record.entity.CounselingNote;
import com.ssafy.a308.domain.record.repository.CounselingNoteRepository;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CounselingNoteQueryService {

    private final UserRepository userRepository;
    private final CounselingNoteRepository counselingNoteRepository;
    private final CounselorProfileRepository counselorProfileRepository;

//    상담수첩 전체 조회 (+필터)
    public List<CounselingNoteListResponse> getCounselingNotes(Long userId ,Long youthId, Long counselingId) {

        User user = findUser(userId);
        validateCounselorRole(user);

        CounselorProfile counselor = findCounselorProfileByUserId(userId);
        Long counselorId = counselor.getId();

        if (youthId != null && counselingId != null) {
//            특정 상담의 특정 학생
            return counselingNoteRepository.findListByCounselorAndYouthAndCounseling(counselorId, youthId, counselingId);
        } else if (youthId != null) {
//            특정 학생의 상담수첩 전체
            return counselingNoteRepository.findListByCounselorAndYouth(counselorId, youthId);
        } else if (counselingId != null) {
//            특정 상담의 상담수첩 전체
            return counselingNoteRepository.findListByCounselorAndCounseling(counselorId, counselingId);
        } else {
//            상담수첩 전체
            return counselingNoteRepository.findListByCounselor(counselorId);
        }
    }

//    상담수첩 단건 조회
    public CounselingNoteDetailResponse getCounselingNote(Long userId, Long noteId) {

        validateNoteId(noteId);

        User user = findUser(userId);
        validateCounselorRole(user);

        CounselorProfile counselor = findCounselorProfileByUserId(userId);

        CounselingNote note = findCounselingNote(noteId);

        // 본인(상담사) 작성 노트인지 검증
        if (!note.getCounselor().getId().equals(counselor.getId())) {
            throw new CustomException(ErrorCode.COUNSELING_NOTE_FORBIDDEN);
        }

        return CounselingNoteDetailResponse.from(note);
    }

    private void validateNoteId(Long noteId) {
        if (noteId == null || noteId <= 0) {
            throw new CustomException(ErrorCode.BAD_REQUEST);
        }
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));
    }

    private void validateCounselorRole(User user) {
        if (user.getRole() != UserRole.COUNSELOR) {
            throw new CustomException(ErrorCode.COUNSELOR_ONLY);
        }
    }

    private CounselorProfile findCounselorProfileByUserId(Long userId) {
        return counselorProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELOR_PROFILE_NOT_FOUND));
        // COUNSELOR_PROFILE_NOT_FOUND 있으면 그걸로 교체 추천
    }

    private CounselingNote findCounselingNote(Long noteId) {
        return counselingNoteRepository.findById(noteId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOTE_NOT_FOUND));
    }
}
