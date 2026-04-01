package com.ssafy.a308.global.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springdoc.core.models.GroupedOpenApi;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI openAPI() {
        Info info = new Info()
                .title("A308 API")
                .description("""
                    SSAFY A308 프로젝트 API 문서입니다.
            
                    ### API Groups (Alphabetical Order)
                    - avatar: 아바타 관련 기능
                    - chatbot: 챗봇 대화 기능
                    - counselor: 상담사 프로필/목록 관리
                    - counseling: 상담 생성/신청/승인/참여/조회 등 상담 도메인
                    - drawing: 그림/드로잉 관련 기능
                    - health: 서버 상태 확인(헬스 체크)
                    - notification: 알림 관련 기능
                    - oauth: 소셜 로그인, 토큰 재발급, 로그아웃 등 인증 플로우
                    - record: 상담 수첩, 소감문 관리
                    - user: 로그인 상태 확인(/auth/me) 등 사용자 인증 조회
                    - rtc: RTC(LiveKit) 토큰 발급 등 실시간 상담 연결
                    """)
                .version("v1.0.0")
                .contact(new Contact().name("A308 Team"));

        List<Server> servers = List.of(
                new Server().url("http://localhost:8080").description("local"),
                new Server().url("https://i14a308.p.ssafy.io/be/").description("prod")
        );

        String jwtSchemeName = "bearerAuth";

        return new OpenAPI()
                .info(info)
                .servers(servers);
    }

//    도메인별 Swagger 그룹핑
    @Bean
    public GroupedOpenApi userApi() {
        return GroupedOpenApi.builder()
                .group("user")
                .packagesToScan("com.ssafy.a308.domain.user.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi oauthApi() {
        return GroupedOpenApi.builder()
                .group("oauth")
                .packagesToScan("com.ssafy.a308.domain.oauth.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi avatarApi() {
        return GroupedOpenApi.builder()
                .group("avatar")
                .packagesToScan("com.ssafy.a308.domain.avatar.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi youthApi() {
        return GroupedOpenApi.builder()
                .group("youth")
                .packagesToScan("com.ssafy.a308.domain.youth.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi counselorApi() {
        return GroupedOpenApi.builder()
                .group("counselor")
                .packagesToScan("com.ssafy.a308.domain.counselor.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi counselingApi() {
        return GroupedOpenApi.builder()
                .group("counseling")
                .packagesToScan("com.ssafy.a308.domain.counseling.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi recordApi() {
        return GroupedOpenApi.builder()
                .group("record")
                .packagesToScan("com.ssafy.a308.domain.record.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi drawingApi() {
        return GroupedOpenApi.builder()
                .group("drawing")
                .packagesToScan("com.ssafy.a308.domain.drawing.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi notificationApi() {
        return GroupedOpenApi.builder()
                .group("notification")
                .packagesToScan("com.ssafy.a308.domain.notification.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi chatbotApi() {
        return GroupedOpenApi.builder()
                .group("chatbot")
                .packagesToScan("com.ssafy.a308.domain.chat.controller")
                .build();
    }

    @Bean
    public GroupedOpenApi webrtcApi() {
        return GroupedOpenApi.builder()
                .group("webrtc")
                .packagesToScan("com.ssafy.a308.domain.rtc.controller")
                .build();
    }
    @Bean
    public GroupedOpenApi globalApi() {
        return GroupedOpenApi.builder()
                .group("health")
                .packagesToScan("com.ssafy.a308.domain.health")
                .build();
    }

    @Bean
    public GroupedOpenApi cardApi() {
        return GroupedOpenApi.builder()
                .group("casecard")
                .packagesToScan("com.ssafy.a308.domain.casecard.controller")
                .build();
    }


}
