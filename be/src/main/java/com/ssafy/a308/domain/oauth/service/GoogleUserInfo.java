package com.ssafy.a308.domain.oauth.service;

import com.ssafy.a308.global.common.enums.OAuthProvider;

import java.util.Map;

public class GoogleUserInfo implements OAuthUserInfo {

    private final Map<String, Object> attr;

    public GoogleUserInfo(Map<String, Object> attr) {
        this.attr = attr;
    }

    @Override public OAuthProvider provider() { return OAuthProvider.GOOGLE; }
    @Override public String providerUserId() { return (String) attr.get("sub"); }
    @Override public String email() { return (String) attr.get("email"); }
}
