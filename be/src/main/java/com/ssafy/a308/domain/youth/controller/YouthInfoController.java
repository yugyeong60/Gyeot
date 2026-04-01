package com.ssafy.a308.domain.youth.controller;

import com.ssafy.a308.domain.youth.dto.request.YouthInfoRequest;
import com.ssafy.a308.domain.youth.dto.request.YouthInfoUpdateRequest;
import com.ssafy.a308.domain.youth.dto.response.YouthInfoResponse;
import com.ssafy.a308.domain.youth.service.YouthCommandService;
import com.ssafy.a308.domain.youth.service.YouthQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.common.response.ApiResponse;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/youth")
public class YouthInfoController {

    private final YouthCommandService youthCommandService;
    private final YouthQueryService youthQueryService;

//    청소년 추가 정보 기입
    @Operation(
            summary = "청소년 추가 정보 등록",
            description = "청소년 사용자가 최초 회원가입 후 추가 정보를 등록합니다."
    )
    @PostMapping("/info")
    public ResponseEntity<ApiResponseBody<Void>> saveYouthInfo(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody @Valid YouthInfoRequest request,
            HttpServletResponse response
    ) {
        youthCommandService.registerYouthInfo(principal.getUserId(), request, response);
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.YOUTH_INFO_SAVED, null));
    }

//    청소년 단일 조회 (청소년 본인)
    @Operation(
            summary = "청소년 본인 정보 조회",
            description = "로그인한 청소년 본인의 프로필 정보를 조회합니다."
    )
    @GetMapping("/info")
    public ResponseEntity<ApiResponseBody<YouthInfoResponse>> getMyYouthInfo(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        YouthInfoResponse response = youthQueryService.getMyYouthInfo(principal.getUserId());
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.YOUTH_PROFILE_FOUND, response));
    }

//    청소년 프로필 수정
    @Operation(
            summary = "청소년 정보 수정",
            description = "로그인한 청소년 본인의 프로필 정보를 수정합니다."
    )
    @PutMapping("/info")
    public ResponseEntity<ApiResponseBody<YouthInfoResponse>> updateMyYouthInfo(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody YouthInfoUpdateRequest request
    ) {
        YouthInfoResponse response = youthCommandService.updateMyYouthInfo(principal.getUserId(), request);
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.YOUTH_PROFILE_UPDATED, response));
    }
}
