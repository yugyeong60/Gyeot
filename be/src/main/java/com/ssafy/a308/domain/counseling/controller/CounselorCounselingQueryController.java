package com.ssafy.a308.domain.counseling.controller;

import com.ssafy.a308.domain.counseling.dto.response.ApprovedYouthResponse;
import com.ssafy.a308.domain.counseling.dto.response.CounselingResponse;
import com.ssafy.a308.domain.counseling.service.CounselingQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/counseling/counselor")
@RequiredArgsConstructor
public class CounselorCounselingQueryController {

    private final CounselingQueryService counselingQueryService;

    // 승인된 학생 목록
    @Operation(
            summary = "승인된 청소년 목록 조회",
            description = "상담사가 특정 상담(counselingId)에 대해 승인된 청소년 목록을 조회합니다."
    )
    @GetMapping("/{counselingId}/approved-youth")
    public ResponseEntity<ApiResponseBody<List<ApprovedYouthResponse>>> getApprovedYouth(
            @PathVariable Long counselingId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_APPROVED_YOUTH_LIST_FETCHED,
                        counselingQueryService.getApprovedYouthList(
                                user.getUserId(), counselingId
                        )
                )
        );
    }

    // 완료한 상담 리스트
    @Operation(
            summary = "완료된 상담 목록 조회",
            description = "상담사가 완료한 상담 목록을 조회합니다."
    )
    @GetMapping("/completed")
    public ResponseEntity<ApiResponseBody<List<CounselingResponse>>> getCompleted(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_COMPLETED_LIST_FETCHED,
                        counselingQueryService.getCompletedCounselings(user.getUserId())
                )
        );
    }

    // 진행중 상담 리스트
    @Operation(
            summary = "진행중 상담 목록 조회",
            description = "상담사가 현재 진행 중인 상담 목록을 조회합니다."
    )
    @GetMapping("/ongoing")
    public ResponseEntity<ApiResponseBody<List<CounselingResponse>>> getOngoing(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_ONGOING_LIST_FETCHED,
                        counselingQueryService.getOngoingCounselings(user.getUserId())
                )
        );
    }
}
