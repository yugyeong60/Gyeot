package com.ssafy.a308.domain.counseling.controller;

import com.ssafy.a308.domain.counseling.dto.response.CounselingResponse;
import com.ssafy.a308.domain.counseling.service.CounselingQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/counseling")
@RequiredArgsConstructor
class CounselingQueryController {

    private final CounselingQueryService counselingQueryService;

    // 전체 집단 상담 리스트 조회
    @Operation(
            summary = "집단 상담 목록 조회",
            description = "개설된 집단 상담 목록을 전체 조회합니다."
    )
    @GetMapping("/group")
    public ResponseEntity<ApiResponseBody<List<CounselingResponse>>> getGroupCounselings() {
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(
                        SuccessCode.COUNSELING_GROUP_LIST_FETCHED,
                        counselingQueryService.getGroupCounselings()
                )
        );
    }
}
