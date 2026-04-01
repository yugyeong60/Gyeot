package com.ssafy.a308.domain.rtc.service;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class LiveKitService {

    @Value("${livekit.api-key}")
    private String apiKey;

    @Value("${livekit.api-secret}")
    private String apiSecret;

    public String createToken(String roomName, Long userId, String participantName) {
        // Video grants 설정
        Map<String, Object> videoGrant = new HashMap<>();
        videoGrant.put("roomJoin", true);
        videoGrant.put("room", roomName);
        videoGrant.put("canPublish", true);
        videoGrant.put("canSubscribe", true);

        // Metadata: 다른 참가자들이 유저 ID를 확인할 수 있도록 JSON으로 저장
        String metadata = String.format("{\"userId\": %d, \"userName\": \"%s\"}", userId, participantName);

        Map<String, Object> claims = new HashMap<>();
        claims.put("video", videoGrant);
        claims.put("name", participantName);
        claims.put("metadata", metadata);

        Key key = Keys.hmacShaKeyFor(apiSecret.getBytes(StandardCharsets.UTF_8));

        return Jwts.builder()
                .setSubject(String.valueOf(userId)) // Identity를 유저 ID로 설정
                .setIssuer(apiKey)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 86400000))
                .addClaims(claims)
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }
}