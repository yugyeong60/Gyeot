package com.ssafy.a308.domain.chat.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;
import lombok.extern.jackson.Jacksonized;

@Getter
@Builder
@Jacksonized
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
public class ChatbotRequest {

    @JsonProperty("user_id")
    private Long userId;

    @JsonProperty("message")
    private String message;

    @JsonProperty("signal")
    private String signal;

    @JsonProperty("currents")
    private String currents;
}
