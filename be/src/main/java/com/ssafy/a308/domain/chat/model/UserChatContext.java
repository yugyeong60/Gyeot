package com.ssafy.a308.domain.chat.model;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.a308.domain.chat.dto.redis.RedisUserStatusDto;
import com.ssafy.a308.domain.chat.dto.response.ChatHistoryResponse;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.extern.slf4j.Slf4j;

import java.util.List;

@Slf4j
@Data
@AllArgsConstructor
public class UserChatContext {
    private final Long userId;
    private final RedisUserStatusDto status;
    private final List<ChatHistoryResponse> history;
    private static final ObjectMapper objectMapper = new ObjectMapper();

    public String getCurrentSignal() {
        if (status.getStack() >= 10) return "red";
        if (status.getStack() > 7) return "yellow";
        return "green";
    }

    public String getFormattedHistory() {

        String currentsJsonString;
        try {
            currentsJsonString = objectMapper.writeValueAsString(history);
        } catch (JsonProcessingException e) {
            throw new CustomException(ErrorCode.INTERNAL_SERVER_ERROR);
        }

        return currentsJsonString;
    }

    public RedisUserStatusDto nextStatus(String aiLabel, String isNudge) {
        int currentStack = status.getStack();
        int score = 0;

        // 1. 라벨별 점수 계산 (누적용)
        switch (aiLabel) {
            case "정상"      -> score = -1;
            case "관찰 필요"  -> score = 1;
            case "상담 필요"  -> score = 2;
            case "학대 의심"  -> score = 5;
            case "응급"      -> score = 10;
            default         -> score = 0;
        }

        // 2. 스택 적용
        int calculatedStack = currentStack + score;
        if (calculatedStack < 0) calculatedStack = 0;

        // 3. 최종 스택 결정 (넛지 시 0으로 리셋)
        int finalStack = isNudge.equals("true") ? 0 : calculatedStack;

        // ✅ 4. 로그 출력 (가독성 좋게 포맷팅)
        // 개발 중에는 info 권장 (trace는 설정 안 하면 안 보임)
        log.info("📊 [Status Update] User:{} | Label:'{}'({}) | Nudge:{} | Stack: {} -> {} (Final: {})",
                userId, aiLabel, score, isNudge, currentStack, calculatedStack, finalStack);

        // 4. DTO 반환
        // 넛지가 발생했다면 lastNudge 시점을 현재 턴(turn + 1)으로 갱신
        return new RedisUserStatusDto(
                status.getTurn() + 1,
                finalStack,
                isNudge.equals("true") ? status.getTurn() + 1 : status.getLastNudge()
        );
    }
}
