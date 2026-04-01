package com.ssafy.a308.domain.rtc.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class TokenRequest {
    @NotBlank(message = "방 이름은 필수입니다.")
    private String roomName;
}