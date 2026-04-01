package com.ssafy.a308.domain.counseling.controller;

import com.ssafy.a308.domain.counseling.service.CounselingParticipationService;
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
@RequestMapping("/counseling")
@RequiredArgsConstructor
public class CounselingParticipationController {

    private final CounselingParticipationService participationService;

    // 청소년 입장
    @Operation(
            summary = "상담 입장(청소년)",
            description = "청소년이 특정 상담(counselingId)에 입장 처리합니다."
    )
    @PostMapping("/{counselingId}/enter")
    public ResponseEntity<ApiResponseBody<Void>> enter(
            @PathVariable Long counselingId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        participationService.enter(user.getUserId(), counselingId);
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_ENTERED,
                        null
                )
        );
    }

    // 청소년 퇴장
    @Operation(
            summary = "상담 퇴장(청소년)",
            description = "청소년이 특정 상담(counselingId)에서 퇴장 처리합니다."
    )
    @PostMapping("/{counselingId}/leave")
    public ResponseEntity<ApiResponseBody<Void>> leave(
            @PathVariable Long counselingId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        participationService.leave(user.getUserId(), counselingId);
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_LEFT,
                        null
                )
        );
    }

    // 상담사 입장
    @Operation(
            summary = "상담 입장(상담사)",
            description = "상담사가 특정 상담(counselingId)에 입장 처리합니다."
    )
    @PostMapping("/{counselingId}/counselor/enter")
    public ResponseEntity<ApiResponseBody<Void>> counselorEnter(
            @PathVariable Long counselingId,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        participationService.counselorEnter(user.getUserId(), counselingId);
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELOR_ENTERED,
                        null
                )
        );
    }
}