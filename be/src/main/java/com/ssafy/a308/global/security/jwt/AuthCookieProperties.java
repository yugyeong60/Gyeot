package com.ssafy.a308.global.security.jwt;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter @Setter
@ConfigurationProperties(prefix = "app.auth.cookie")
public class AuthCookieProperties {
    private String accessName;
    private String refreshName;

    private long accessMaxAgeSeconds;
    private long refreshMaxAgeSeconds;

    private String sameSite; // Lax / None / Strict
    private boolean secure;

    private String domain; // prod에서 필요하면 설정, local은 ""
}
