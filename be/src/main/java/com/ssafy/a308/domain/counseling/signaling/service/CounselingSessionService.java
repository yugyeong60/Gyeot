package com.ssafy.a308.domain.counseling.signaling.service;

import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.counseling.repository.CounselingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class CounselingSessionService {

    private final RedisTemplate<String, Object> redisTemplate;
    private final CounselingRepository counselingRepository;

    // 수행 확인 기준 -> 테스트 시 이곳을 변경하여 사용해주세요!!
    private static final long LIMIT = 60 * 1000; // 30분(30 * 60 * 1000)ㅋ

    private String key(Long id) {
        return "counseling:" + id;
    }

    public void join(Long counselingId, String role) {
        String k = key(counselingId);
        long now = System.currentTimeMillis();

        // 중복 JOIN 방지
        if (redisTemplate.opsForHash().hasKey(k, role + "_JOIN")) return;

        redisTemplate.opsForHash().put(k, role + "_JOIN", now);

        boolean bothJoined =
                redisTemplate.opsForHash().hasKey(k, "YOUTH_JOIN") &&
                        redisTemplate.opsForHash().hasKey(k, "COUNSELOR_JOIN");

        if (bothJoined && !redisTemplate.opsForHash().hasKey(k, "OVERLAP")) {
            redisTemplate.opsForHash().put(k, "OVERLAP", now);
        }

        // TTL(상담 2시간이므로 2시간으로 지정) 추가
        redisTemplate.expire(k, Duration.ofHours(2));
    }

    public void leave(Long counselingId, String role) {
        String k = key(counselingId);
        long now = System.currentTimeMillis();

        Long overlap = (Long) redisTemplate.opsForHash().get(k, "OVERLAP");
        if (overlap == null) {
            redisTemplate.opsForHash().delete(k, role + "_JOIN");
            return;
        }

        long acc = getAcc(k) + (now - overlap);
        redisTemplate.opsForHash().put(k, "ACC", acc);

        // OVERLAP 종료 + JOIN 제거
        redisTemplate.opsForHash().delete(k, "OVERLAP");
        redisTemplate.opsForHash().delete(k, role + "_JOIN");

        if (acc >= LIMIT) {
            counselingRepository.findById(counselingId)
                    .ifPresent(Counseling::markConducted);
            redisTemplate.delete(k);
        }
    }


    private long getAcc(String k) {
        Long v = (Long) redisTemplate.opsForHash().get(k, "ACC");
        return v == null ? 0 : v;
    }
}