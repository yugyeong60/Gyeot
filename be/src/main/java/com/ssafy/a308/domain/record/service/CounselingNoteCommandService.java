package com.ssafy.a308.domain.record.service;

import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.repository.CounselingRepository;
import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.domain.counselor.repository.CounselorProfileRepository;
import com.ssafy.a308.domain.record.dto.request.CounselingNoteCreateRequest;
import com.ssafy.a308.domain.record.dto.request.CounselingNoteUpdateRequest;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteCreateResponse;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteResponse;
import com.ssafy.a308.domain.record.entity.CounselingNote;
import com.ssafy.a308.domain.record.repository.CounselingNoteRepository;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.repository.UserRepository;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.domain.youth.repository.YouthProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional
public class CounselingNoteCommandService {

    private final UserRepository userRepository;
    private final CounselorProfileRepository counselorProfileRepository;

    private final YouthProfileRepository youthProfileRepository;
    private final CounselingRepository counselingRepository;

    private final CounselingNoteRepository counselingNoteRepository;

//    상담 수첩 생성
    public CounselingNoteCreateResponse createCounselingNotes(Long userId, CounselingNoteCreateRequest request) {

        User user = findUser(userId);
        validateCounselorRole(user);

        CounselorProfile counselor = findCounselorProfileByUserId(userId);

        Counseling counseling = findCounseling(request.getCounselingId());

//        본인(상담사) 상담만 접근 가능
        if (!counseling.isOwnedBy(counselor.getId())) {
            throw new CustomException(ErrorCode.COUNSELING_FORBIDDEN);
        }

//        청소년 목록 추출
        List<Long> youthIds = request.getNotes().stream()
                .map(CounselingNoteCreateRequest.Note::getYouthId)
                .filter(id -> id != null)
                .distinct()
                .toList();

//        청소년 존재 여부
        List<YouthProfile> youths = youthProfileRepository.findAllById(youthIds);
        if (youths.size() != youthIds.size()) {
            throw new CustomException(ErrorCode.YOUTH_NOT_FOUND);
        }

        Map<Long, YouthProfile> youthMap = youths.stream()
                .collect(java.util.stream.Collectors.toMap(YouthProfile::getId, y -> y));

//        상담 수첩 생성
        List<CounselingNote> notes = request.getNotes().stream()
                .map(item -> CounselingNote.create(
                        counseling,
                        youthMap.get(item.getYouthId()),
                        counselor,
                        item.getDescription()
                ))
                .toList();

        List<CounselingNote> saved = counselingNoteRepository.saveAll(notes);

        return CounselingNoteCreateResponse.from(counseling.getId(), saved);
    }

//    상담 수첩 수정
    public CounselingNoteResponse updateCounselingNote(
            Long userId,
            Long noteId,
            CounselingNoteUpdateRequest request
    ) {

        validateNoteId(noteId);

        User user = findUser(userId);
        validateCounselorRole(user);

        CounselorProfile counselor = findCounselorProfileByUserId(userId);

        CounselingNote note = counselingNoteRepository.findById(noteId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOTE_NOT_FOUND));

//        본인(상담사) 작성 상담수첩만 접근 가능
        if (!note.getCounseling().isOwnedBy(counselor.getId())) {
            throw new CustomException(ErrorCode.COUNSELING_NOTE_FORBIDDEN);
        }

        if (request.getDescription() != null) {
            note.updateDescription(request.getDescription());
        }

        return CounselingNoteResponse.from(note);
    }

//    상담 수첩 삭제
    public void deleteCounselingNote(Long userId, Long noteId) {

        validateNoteId(noteId);

        User user = findUser(userId);
        validateCounselorRole(user);

        CounselorProfile counselor = findCounselorProfileByUserId(userId);

        CounselingNote note = counselingNoteRepository.findById(noteId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOTE_NOT_FOUND));

//        본인(상담사) 작성 상담수첩만 접근 가능
        if (!note.getCounseling().isOwnedBy(counselor.getId())) {
            throw new CustomException(ErrorCode.COUNSELING_NOTE_FORBIDDEN);
        }

        counselingNoteRepository.delete(note);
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
                .orElseThrow(() -> new CustomException(ErrorCode.NOT_FOUND));
    }

    private YouthProfile findYouth(Long youthId) {
        return youthProfileRepository.findById(youthId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_NOT_FOUND));
    }

    private Counseling findCounseling(Long counselingId) {
        return counselingRepository.findById(counselingId)
                .orElseThrow(() -> new CustomException(ErrorCode.COUNSELING_NOT_FOUND));
    }
}
