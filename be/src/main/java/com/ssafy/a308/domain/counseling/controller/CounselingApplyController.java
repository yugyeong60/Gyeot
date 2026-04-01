package com.ssafy.a308.domain.counseling.controller;

import com.ssafy.a308.domain.counseling.dto.request.ApplyGroupCounselingRequest;
import com.ssafy.a308.domain.counseling.dto.request.ApplyIndividualCounselingRequest;
import com.ssafy.a308.domain.counseling.service.CounselingApplyService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/counseling-application")
@RequiredArgsConstructor
public class CounselingApplyController {

    private final CounselingApplyService counselingApplyService;

    // 개인 상담 예약 신청
    @Operation(
            summary = "개인 상담 신청",
            description = "청소년이 특정 상담사에게 개인 상담을 신청합니다."
    )
    @PostMapping("/individual")
    public ResponseEntity<ApiResponseBody<Void>> applyIndividual(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestBody @Valid ApplyIndividualCounselingRequest request
    ) {
        counselingApplyService.applyIndividual(user.getUserId(), request);
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.COUNSELING_APPLIED, null));
    }

    // 집단 상담 예약 신청
    @Operation(
            summary = "집단 상담 신청",
            description = "청소년이 집단 상담 프로그램에 참여 신청합니다."
    )
    @PostMapping("/group")
    public ResponseEntity<ApiResponseBody<Void>> applyGroup(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestBody @Valid ApplyGroupCounselingRequest request
    ) {
        counselingApplyService.applyGroup(user.getUserId(), request);
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.COUNSELING_APPLIED, null));
    }
}
