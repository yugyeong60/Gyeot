package com.ssafy.a308.domain.record.controller;


import com.ssafy.a308.domain.counseling.dto.response.CounselingDiaryResponse;
import com.ssafy.a308.domain.counseling.service.CounselingQueryService;
import com.ssafy.a308.domain.record.dto.request.CounselingDiaryCreateRequest;
import com.ssafy.a308.domain.record.dto.request.CounselingDiaryUpdateRequest;
import com.ssafy.a308.domain.record.entity.CounselingDiary;
import com.ssafy.a308.domain.record.service.CounselingDiaryCommandService;
import com.ssafy.a308.domain.record.service.CounselingDiaryQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.common.enums.UserRole;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/counseling-diary")
public class CounselingDiaryController {

    private final CounselingDiaryQueryService counselingDiaryQueryService;
    private final CounselingDiaryCommandService counselingDiaryCommandService;

//    소감문 조회
    @Operation(
            summary = "상담 소감문 조회",
            description = "특정 상담(counselingId)에 대한 상담 소감문을 조회합니다. 청소년 본인이 조회할 수 있습니다."
    )
    @GetMapping("/{counselingId}")
    public ResponseEntity<ApiResponseBody<CounselingDiaryResponse>> getYouthDiary(
            @PathVariable Long counselingId,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        UserRole role = UserRole.valueOf(principal.getRole());

        CounselingDiaryResponse response =
                counselingDiaryQueryService.getYouthDiary(
                        counselingId,
                        principal.getUserId(),
                        role
                );

        return ResponseEntity.ok(ApiResponseBody.onSuccess(
                SuccessCode.COUNSELING_DIARY_FETCHED,
                response
        ));
    }

//    소감문 작성
    @Operation(
            summary = "상담 소감문 작성",
            description = "청소년이 특정 상담(counselingId)에 대한 상담 소감문을 작성합니다."
    )
    @PostMapping("/{counselingId}")
    public ApiResponseBody<CounselingDiaryResponse> createYouthDiary(
            @PathVariable Long counselingId,
            @Valid @RequestBody CounselingDiaryCreateRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        UserRole role = UserRole.valueOf(principal.getRole());

        CounselingDiaryResponse response = counselingDiaryCommandService.createYouthDiary(
                counselingId,
                principal.getUserId(),
                role,
                request
        );

        return ApiResponseBody.onSuccess(
                SuccessCode.COUNSELING_DIARY_CREATED,
                response
        );
    }

//    소감문 수정
    @Operation(
            summary = "상담 소감문 수정",
            description = "청소년이 본인이 작성한 상담 소감문을 수정합니다."
    )
    @PutMapping("/{counselingId}")
    public ApiResponseBody<CounselingDiaryResponse> updateYouthDiary(
            @PathVariable Long counselingId,
            @Valid @RequestBody CounselingDiaryUpdateRequest request,
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        UserRole role = UserRole.valueOf(principal.getRole());

        CounselingDiaryResponse response = counselingDiaryCommandService.updateYouthDiary(
                counselingId,
                principal.getUserId(),
                role,
                request
        );

        return ApiResponseBody.onSuccess(
                SuccessCode.COUNSELING_DIARY_UPDATED,
                response
        );
    }

}
