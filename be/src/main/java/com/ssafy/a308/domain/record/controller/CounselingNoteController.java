package com.ssafy.a308.domain.record.controller;

import com.ssafy.a308.domain.record.dto.request.CounselingNoteCreateRequest;
import com.ssafy.a308.domain.record.dto.request.CounselingNoteUpdateRequest;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteCreateResponse;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteDetailResponse;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteListResponse;
import com.ssafy.a308.domain.record.dto.response.CounselingNoteResponse;
import com.ssafy.a308.domain.record.service.CounselingNoteCommandService;
import com.ssafy.a308.domain.record.service.CounselingNoteQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/counseling-notes")
public class CounselingNoteController {

    private final CounselingNoteQueryService counselingNoteQueryService;
    private final CounselingNoteCommandService counselingNoteCommandService;

//    상담수첩 전체 조회 (+필터)
    @Operation(
            summary = "상담 수첩 전체 조회",
            description = "상담사 본인이 작성한 상담수첩을 전체 조회합니다. youthId, counselingId로 필터링할 수 있습니다."
    )
    @GetMapping
    public ResponseEntity<ApiResponseBody<List<CounselingNoteListResponse>>> getCounselingNotes(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) Long youthId,
            @RequestParam(required = false) Long counselingId
    ) {
        List<CounselingNoteListResponse> response =
                counselingNoteQueryService.getCounselingNotes(principal.getUserId(), youthId, counselingId);

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.COUNSELING_NOTE_LIST_FETCHED, response)
        );
    }

//    상담 수첩 단건조회
    @Operation(
            summary = "상담 수첩 단건 조회",
            description = "상담사 본인이 작성한 특정 상담수첩(noteId)을 단건 조회합니다."
    )
    @GetMapping("/{noteId}")
    public ResponseEntity<ApiResponseBody<CounselingNoteDetailResponse>> getCounselingNote(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long noteId
    ) {
        CounselingNoteDetailResponse response =
                counselingNoteQueryService.getCounselingNote(principal.getUserId(), noteId);

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.COUNSELING_NOTE_FETCHED, response)
        );
    }

//    상담 수첩 작성
    @Operation(
            summary = "상담 수첩 작성",
            description = "상담사가 상담수첩을 작성합니다. 한 상담 회차(counselingId)에 대해 청소년별 상담수첩이 생성됩니다."
    )
    @PostMapping
    public ResponseEntity<ApiResponseBody<CounselingNoteCreateResponse>> createCounselingNote(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CounselingNoteCreateRequest request
    ) {
        CounselingNoteCreateResponse response =
                counselingNoteCommandService.createCounselingNotes(
                        principal.getUserId(),
                        request
                );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_NOTE_CREATED,
                        response
                ));
    }

//    상담수첩 수정
    @Operation(
            summary = "상담 수첩 수정",
            description = "상담사가 특정 상담수첩(noteId)의 내용을 수정합니다."
    )
    @PutMapping("/{noteId}")
    public ResponseEntity<ApiResponseBody<CounselingNoteResponse>> updateCounselingNote(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long noteId,
            @Valid @RequestBody CounselingNoteUpdateRequest request
    ) {
        CounselingNoteResponse response =
                counselingNoteCommandService.updateCounselingNote(
                        principal.getUserId(),
                        noteId,
                        request
                );

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.COUNSELING_NOTE_UPDATED, response)
        );
    }

//    상담 수첩 삭제
    @Operation(
            summary = "상담 수첩 삭제",
            description = "상담사가 특정 상담수첩(noteId)을 삭제합니다."
    )
    @DeleteMapping("/{noteId}")
    public ResponseEntity<ApiResponseBody<Void>> deleteCounselingNote(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long noteId
    ) {
        counselingNoteCommandService.deleteCounselingNote(principal.getUserId(), noteId);

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.COUNSELING_NOTE_DELETED, null)
        );
    }

}
