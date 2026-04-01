package com.ssafy.a308.domain.counseling.controller;

import com.ssafy.a308.domain.counseling.dto.request.CreateGroupCounselingRequest;
import com.ssafy.a308.domain.counseling.service.CounselingService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/counseling")
@RequiredArgsConstructor
public class CounselingController {

    private final CounselingService counselingService;

    @PostMapping("/{counselingId}/open")
    public ResponseEntity<ApiResponseBody<Void>> open(
            @PathVariable Long counselingId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        counselingService.open(counselingId, user.getUserId());
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.COUNSELING_OPENED, null)
        );
    }

    @PostMapping("/{counselingId}/close")
    public ResponseEntity<ApiResponseBody<Void>> close(
            @PathVariable Long counselingId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        counselingService.close(counselingId, user.getUserId());
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.COUNSELING_CLOSED, null)
        );
    }

    @PostMapping("/group")
    public ResponseEntity<ApiResponseBody<Void>> createGroupCounseling(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestBody CreateGroupCounselingRequest request
    ) {
        counselingService.createGroupCounseling(user.getUserId(), request);
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.COUNSELING_CREATED, null)
        );
    }
}
