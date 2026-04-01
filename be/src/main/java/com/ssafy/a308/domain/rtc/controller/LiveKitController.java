package com.ssafy.a308.domain.rtc.controller;

import com.ssafy.a308.domain.rtc.dto.TokenRequest;
import com.ssafy.a308.domain.rtc.dto.TokenResponse;
import com.ssafy.a308.domain.rtc.service.LiveKitService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/token")
@RequiredArgsConstructor
public class LiveKitController {

    private final LiveKitService liveKitService;

    /**
     * LiveKit 세션 접속을 위한 JWT 토큰 발급
     * @param principal 인증된 사용자 정보
     * @param request 방 이름 정보를 담은 DTO
     * @return 발급된 LiveKit 토큰
     */
    @Operation(
            summary = "LiveKit 접속 토큰 발급",
            description = "실시간 상담을 위해 LiveKit 방에 접속할 수 있는 JWT 토큰을 발급합니다."
    )
    @PostMapping
    public ResponseEntity<ApiResponseBody<TokenResponse>> createToken(
            @AuthenticationPrincipal UserPrincipal principal, //
            @Valid @RequestBody TokenRequest request //
    ) {
        // 1. UserPrincipal에서 안전하게 ID와 이름을 추출
        Long userId = principal.getUserId();
        String userName = principal.getUsername();

        // 2. 서비스 호출하여 JWT 토큰 생성
        String token = liveKitService.createToken(
                request.getRoomName(),
                userId,
                userName
        );

        // 3. 응답 DTO 생성
        TokenResponse responseData = new TokenResponse(token);

        // 4. 공통 응답 규격에 담아 반환
        return ResponseEntity.ok(ApiResponseBody.onSuccess(
                SuccessCode.OK,
                responseData
        ));
    }
}