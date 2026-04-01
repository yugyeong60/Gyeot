package com.ssafy.a308.global.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                // 쿠키 기반이면 Origin을 명시해야 안전/정상 동작
                .allowedOrigins(
                        "http://localhost:3000",
                        "http://localhost:5173",
                        "http://localhost:8080",
                        "https://i14a308.p.ssafy.io",
                        "http://localhost:5174"
                )

                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")

                // 허용할 헤더
                .allowedHeaders("*")

                // 브라우저가 노출해도 되는 헤더
                .exposedHeaders("Authorization", "Set-Cookie")

                // 쿠키/인증 정보 포함 여부
                .allowCredentials(true)

                // preflight 캐시 시간(초)
                .maxAge(3600);
    }
}
