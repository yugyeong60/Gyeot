package com.ssafy.a308.domain.oauth.service;

import com.ssafy.a308.global.common.enums.OAuthProvider;

import java.util.Map;

@SuppressWarnings("unchecked")
public class NaverUserInfo implements OAuthUserInfo {

    private final Map<String, Object> attr;
    private final Map<String, Object> response;

    public NaverUserInfo(Map<String, Object> attr) {
        this.attr = attr;
        Object respObj = attr.get("response");
        this.response = (respObj instanceof Map) ? (Map<String, Object>) respObj : null;
    }

    @Override
    public OAuthProvider provider() {
        return OAuthProvider.NAVER;
    }

    @Override
    public String providerUserId() {
        if (response == null) return null;
        // 네이버 고유 식별자
        return (String) response.get("id");
    }

    @Override
    public String email() {
        if (response == null) return null;
        return (String) response.get("email");
    }
}
