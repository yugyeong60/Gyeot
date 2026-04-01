package com.ssafy.a308.domain.chat.service;

import com.ssafy.a308.domain.chat.model.UserChatContext;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class AIClient {
    private final WebClient webClient;

    public Mono<ResponseEntity<Flux<org.springframework.core.io.buffer.DataBuffer>>> streamAsk(String message, UserChatContext context) {

        Map<String, Object> body = new HashMap<>();
        body.put("user_id", context.getUserId());
        body.put("message", message);
        body.put("currents", context.getFormattedHistory());
        body.put("signal", context.getCurrentSignal());

        return webClient.post()
                .uri("/api/v1/chat/message/stream")
                .bodyValue(body)
                .retrieve()
                .toEntityFlux(DataBuffer.class); // ★ 헤더 + 바디(Flux)를 다 가져옴
    }

//    public ChatbotResponse ask(ChatbotRequest request) {
//        return restClient.post()
//                .uri("/api/v1/chat/message")
//                .contentType(MediaType.APPLICATION_JSON)
//                .body(request)
//                .retrieve()
//                .onStatus(HttpStatusCode::is4xxClientError, (req, res) -> {
//                    throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
//                })
//                .body(ChatbotResponse.class);
//    }
}
