package com.ssafy.a308.domain.chat.controller;

import com.ssafy.a308.domain.chat.dto.request.ChatbotMessageRequest;
import com.ssafy.a308.domain.chat.dto.response.ChatHistoryResponse;
import com.ssafy.a308.domain.chat.dto.response.ChatbotMessageResponse;
import com.ssafy.a308.domain.chat.service.ChatbotService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

@Slf4j
@RestController
@RequiredArgsConstructor
@RequestMapping("/chat")
public class ChatbotController {

    private final ChatbotService chatbotService;

    @Operation(
            summary = "챗봇 메시지 전송",
            description = "사용자가 메시지를 전송하면 챗봇이 응답을 생성하여 반환합니다."
    )
    @PostMapping("/msg")
    public ResponseEntity<ApiResponseBody<ChatbotMessageResponse>> getReply(
            @RequestBody ChatbotMessageRequest request,
            @AuthenticationPrincipal UserPrincipal user
            ) {
        ChatbotMessageResponse result = chatbotService.processChat(request, user.getUserId());
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.CHAT_SUCCESS, result));
    }

    @Operation(summary = "챗봇 스트리밍 답변", description = "AI 답변을 한 글자씩 실시간으로 받습니다.")
    @PostMapping(value = "/msg/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE) // ★ 중요: produces 설정
    public SseEmitter getReplyStreaming(
            @RequestBody ChatbotMessageRequest request,
            @AuthenticationPrincipal UserPrincipal user
    ) {
        // 1. Emitter 생성 (타임아웃 60초 설정 - AI가 느릴 수 있으므로 넉넉하게)
        SseEmitter emitter = new SseEmitter(60 * 1000L);

        // 2. 유저 ID 처리 (Guest인 경우 null)
        Long userId = (user != null) ? user.getUserId() : null;

        // 3. 서비스 호출 (Emitter를 넘겨줌 -> 서비스가 여기에 데이터를 씀)
        // 리턴값을 받는 게 아니라, emitter에 쏘는 방식입니다.
        chatbotService.processStreamChat(request, userId, request.getContent(),emitter);

        // 4. Emitter를 즉시 반환 (연결 유지됨)
        return emitter;
    }

    @Operation(
            summary = "챗봇 메시지 내역 조회",
            description = "과거 내역을 조회합니다."
    )
    @GetMapping("/history")
    public ResponseEntity<ApiResponseBody<List<ChatHistoryResponse>>> getChatHistory(
            @AuthenticationPrincipal UserPrincipal user,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
        ) {
        List<ChatHistoryResponse> history = chatbotService.getChatHistory(user.getUserId(), page, size);
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.OK, history));
    }

}
