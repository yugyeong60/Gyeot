package com.ssafy.a308.global.common.enums;

/** 소셜 로그인 유형 */

public enum OAuthProvider {
    KAKAO,
    GOOGLE,
    NAVER;

    public static OAuthProvider from(String registrationId) {
        return OAuthProvider.valueOf(registrationId.toUpperCase());
    }

}
