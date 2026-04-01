package com.ssafy.a308.domain.counseling.controller;

import com.ssafy.a308.domain.counseling.service.CounselingManageService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/counseling-application/manage")
@RequiredArgsConstructor
public class CounselingManageController {

    private final CounselingManageService counselingManageService;

    // 상담 신청 승인
    @Operation(
            summary = "상담 신청 승인",
            description = "상담사가 특정 상담 신청(userCounselingId)을 승인 처리합니다."
    )
    @PostMapping("/{userCounselingId}/approve")
    public ResponseEntity<ApiResponseBody<Void>> approve(
            @PathVariable Long userCounselingId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        counselingManageService.approve(user.getUserId(), userCounselingId);
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_APPLICATION_APPROVED,
                        null
                )
        );
    }

    // 상담 신청 거절
    @Operation(
            summary = "상담 신청 거절",
            description = "상담사가 특정 상담 신청(userCounselingId)을 거절 처리합니다."
    )
    @PostMapping("/{userCounselingId}/reject")
    public ResponseEntity<ApiResponseBody<Void>> reject(
            @PathVariable Long userCounselingId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        counselingManageService.reject(user.getUserId(), userCounselingId);
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_APPLICATION_REJECTED,
                        null
                )
        );
    }
}
