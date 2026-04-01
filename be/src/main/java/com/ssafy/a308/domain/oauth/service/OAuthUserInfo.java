package com.ssafy.a308.domain.oauth.service;

import com.ssafy.a308.global.common.enums.OAuthProvider;

public interface OAuthUserInfo {
    OAuthProvider provider();
    String providerUserId();
    String email(); // 없을 수도 있음
}
