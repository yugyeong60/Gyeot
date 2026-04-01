package com.ssafy.a308.global.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocket
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketConfigurer {

    private final WebSocketHandler counselingSignalingHandler; // = SignalingHandler

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(counselingSignalingHandler, "/ws/counseling/signaling")
                .setAllowedOrigins("*"); // CORS 허용 (나중에 도메인 제한 가능)
    }
}