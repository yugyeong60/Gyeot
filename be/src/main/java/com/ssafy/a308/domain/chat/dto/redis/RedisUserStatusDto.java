package com.ssafy.a308.domain.chat.dto.redis;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RedisUserStatusDto {
    private int turn;        // 대화 턴 수
    private int stack;       // 위험 스택
    private int lastNudge;   // 마지막 넛지(권유) 시점

    public static RedisUserStatusDto defaultValue() {
        return new RedisUserStatusDto(0, 0, 0);
    }
}