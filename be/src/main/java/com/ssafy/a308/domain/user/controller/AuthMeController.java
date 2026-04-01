package com.ssafy.a308.domain.user.controller;


import com.ssafy.a308.domain.user.dto.response.AuthMeResponse;
import com.ssafy.a308.domain.user.service.AuthQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.common.response.ApiResponse;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
public class AuthMeController {

    private final AuthQueryService authQueryService;

//    로그인 상태 확인
    @Operation(
            summary = "로그인 상태 확인",
            description = "현재 로그인한 사용자의 인증 상태와 기본 정보를 조회합니다."
    )
    @GetMapping("/me")
    public ResponseEntity<ApiResponseBody<AuthMeResponse>> me(@AuthenticationPrincipal UserPrincipal principal) {
        AuthMeResponse response = authQueryService.getMe(principal.getUserId());
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.OK, response));
    }
}
