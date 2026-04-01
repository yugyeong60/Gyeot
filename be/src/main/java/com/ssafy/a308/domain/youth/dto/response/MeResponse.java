package com.ssafy.a308.domain.youth.dto.response;

import com.ssafy.a308.domain.user.entity.UserStatus;
import com.ssafy.a308.global.common.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class MeResponse {
    private Long userId;
    private UserRole role;
    private UserStatus status;
}
