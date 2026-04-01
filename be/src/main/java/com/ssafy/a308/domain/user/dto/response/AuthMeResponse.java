package com.ssafy.a308.domain.user.dto.response;

import com.ssafy.a308.domain.user.entity.UserStatus;
import com.ssafy.a308.global.common.enums.UserRole;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AuthMeResponse {
    private long userId;
    private UserRole role;
    private UserStatus status;
}
