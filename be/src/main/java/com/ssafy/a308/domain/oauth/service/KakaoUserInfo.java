package com.ssafy.a308.domain.oauth.service;

import com.ssafy.a308.global.common.enums.OAuthProvider;

import java.util.Map;

@SuppressWarnings("unchecked")
public class KakaoUserInfo implements OAuthUserInfo {

    private final Map<String, Object> attr;

    public KakaoUserInfo(Map<String, Object> attr) {
        this.attr = attr;
    }

    @Override public OAuthProvider provider() { return OAuthProvider.KAKAO; }

    @Override
    public String providerUserId() {
        Object id = attr.get("id");
        return String.valueOf(id);
    }

    @Override
    public String email() {
        Map<String, Object> kakaoAccount = (Map<String, Object>) attr.get("kakao_account");
        if (kakaoAccount == null) return null;
        return (String) kakaoAccount.get("email");
    }
}
