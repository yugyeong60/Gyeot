package com.ssafy.a308.domain.chat.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.a308.domain.chat.dto.redis.RedisUserStatusDto;
import com.ssafy.a308.domain.chat.dto.response.ChatHistoryResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class RedisChatbotService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper;

    private String getStatusKey(Long userId) {return "user:status:" + userId;}
    private String getHistoryKey(Long userId) {return "chat:history:" + userId;}

    // 사용자 상태

    public void saveUserStatus(Long userId, RedisUserStatusDto status) {
        String key = getStatusKey(userId);
        Map<String, Object> map = objectMapper.convertValue(status, Map.class);

        redisTemplate.opsForHash().putAll(key, map);
        //TODO: 세션 만료 시간
        redisTemplate.expire(key, Duration.ofHours(24));
    }

    public RedisUserStatusDto getUserStatus(Long userId) {
        String key = getStatusKey(userId);
        Map<Object, Object> entries = redisTemplate.opsForHash().entries(key);

        if(entries.isEmpty()) {
            RedisUserStatusDto defaultStatus = RedisUserStatusDto.defaultValue();
            saveUserStatus(userId, defaultStatus);
            return defaultStatus;
        }

        return objectMapper.convertValue(entries, RedisUserStatusDto.class);
    }

    //대화 메세지
    public void saveChatMessage(Long userId, ChatHistoryResponse message) {
        String key = getHistoryKey(userId);

        redisTemplate.opsForList().rightPush(key, message);
        redisTemplate.opsForList().trim(key, -20, -1);
        redisTemplate.expire(key, Duration.ofHours(1));
    }
    public List<Object> getChatHistory(Long userId) {
        String key = getHistoryKey(userId);
        return redisTemplate.opsForList().range(key, 0, -1);
    }
    // TODO: 테스트용
    public void clearHistory(Long userId) {
        redisTemplate.delete(getHistoryKey(userId));
    }

    public void loadHistoryToRedis(Long userId, List<ChatHistoryResponse> messages) {
        String key = "chat:history:" + userId;

        redisTemplate.delete(key);

        for(ChatHistoryResponse msg: messages) {
            redisTemplate.opsForList().rightPush(key,msg);
        }

        redisTemplate.expire(key, Duration.ofHours(24));
    }


}
