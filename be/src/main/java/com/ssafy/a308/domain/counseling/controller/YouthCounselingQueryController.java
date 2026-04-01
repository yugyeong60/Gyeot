package com.ssafy.a308.domain.counseling.controller;

import com.ssafy.a308.domain.counseling.dto.response.CounselingResponse;
import com.ssafy.a308.domain.counseling.dto.response.MyCounselingResponse;
import com.ssafy.a308.domain.counseling.service.CounselingQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/counseling/youth")
@RequiredArgsConstructor
public class YouthCounselingQueryController {

    private final CounselingQueryService counselingQueryService;

    // 개인 상담 신청 - 예약 가능한 개인 상담 슬롯 조회
    @Operation(
            summary = "예약 가능한 개인 상담 슬롯 조회",
            description = "청소년이 특정 상담사(counselorId)의 특정 날짜(date)에 예약 가능한 개인 상담 슬롯 목록을 조회합니다."
    )
    @GetMapping("/individual")
    public ResponseEntity<ApiResponseBody<List<CounselingResponse>>> getAvailableIndividualCounselings(
            @RequestParam Long counselorId, // 이제 profileId 의미
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_INDIVIDUAL_AVAILABLE_LIST_FETCHED,
                        counselingQueryService.getAvailableIndividualCounselings(
                                counselorId,
                                date
                        )
                )
        );
    }


    // 본인 예약 내역 전체 조회
    @Operation(
            summary = "청소년 본인 예약 내역 전체 조회",
            description = "로그인한 청소년 본인의 상담 예약 내역을 전체 조회합니다."
    )
    @GetMapping
    public ResponseEntity<ApiResponseBody<List<MyCounselingResponse>>> getYouthCounselings(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.YOUTH_COUNSELING_LIST_FETCHED,
                        counselingQueryService.getYouthCounselings(user.getUserId())
                )
        );
    }

    // 완료한 상담 리스트
    @Operation(
            summary = "청소년 완료 상담 목록 조회",
            description = "로그인한 청소년이 완료한 상담 목록을 조회합니다."
    )
    @GetMapping("/completed")
    public ResponseEntity<ApiResponseBody<List<MyCounselingResponse>>> getCompleted(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.YOUTH_COUNSELING_COMPLETED_LIST_FETCHED,
                        counselingQueryService.getYouthCompletedCounselings(user.getUserId())
                )
        );
    }
}
