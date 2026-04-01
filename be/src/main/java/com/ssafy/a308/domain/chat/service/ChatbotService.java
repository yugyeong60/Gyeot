package com.ssafy.a308.domain.chat.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.a308.domain.chat.dto.redis.RedisUserStatusDto;
import com.ssafy.a308.domain.chat.dto.request.ChatbotRequest;
import com.ssafy.a308.domain.chat.dto.request.ChatbotMessageRequest;
import com.ssafy.a308.domain.chat.dto.response.ChatHistoryResponse;
import com.ssafy.a308.domain.chat.dto.response.ChatbotMessageResponse;
import com.ssafy.a308.domain.chat.dto.response.ChatbotResponse;
import com.ssafy.a308.domain.chat.entity.ChatMessage;
import com.ssafy.a308.domain.chat.entity.ChatRole;
import com.ssafy.a308.domain.chat.entity.ChatSession;
import com.ssafy.a308.domain.chat.model.UserChatContext;
import com.ssafy.a308.domain.chat.repository.ChatSessionRepository;
import com.ssafy.a308.domain.chat.repository.ChatbotRepository;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.domain.youth.repository.YouthProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.core.io.buffer.DataBufferUtils;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import reactor.core.publisher.Flux;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ChatbotService {

    private final ChatSessionRepository chatSessionRepository;
    private final YouthProfileRepository youthProfileRepository;
    private final RedisChatbotService redisChatbotService;
    private final AIClient aiClient;
    private final LogService logService;
    private final ObjectMapper objectMapper;
    private final ChatbotRepository chatbotRepository;

    @Transactional
    public ChatbotMessageResponse processChat(ChatbotMessageRequest request, Long userId) {

        ChatSession session = getOrCreateSession(userId);

        UserChatContext userContext = buildUserContext(userId);

        logService.saveUserMessage(session, request.getContent(), userId);

//        ChatbotResponse aiResponse = requestToAI(request.getContent(), userContext);

        ChatbotResponse aiResponse = new ChatbotResponse();

        updateStatus(userId, userContext, aiResponse); //비즈니스 로직 수정

        ChatMessage savedBotMsg = saveBotMessageSync(userId, session, aiResponse.getReply());

        return ChatbotMessageResponse.builder()
                .reply(savedBotMsg.getContent())
                .messageId(savedBotMsg.getId())
                .sessionId(session.getId())
                .createdAt(savedBotMsg.getCreatedAt())
                .action(aiResponse.getAction())
                .build();
    }


    @Transactional
    public void processStreamChat(ChatbotMessageRequest request, Long userId, String content, SseEmitter emitter) {

        ChatSession session = getOrCreateSession(userId);

        UserChatContext userContext = buildUserContext(userId);

        logService.saveUserMessage(session, request.getContent(), userId);

        StringBuilder fullContentBuilder = new StringBuilder();

        // 1. AI 요청 시작
        aiClient.streamAsk(content, userContext)
                .subscribe(entity -> {
                            // ① 헤더 처리 (FastAPI가 보낸 메타데이터)
                            HttpHeaders headers = entity.getHeaders();
                            String encodedLabel = headers.getFirst("X-Chat-Label");
                            String actionStr = headers.getFirst("X-Chat-Action");

                            // 한글 디코딩 (FastAPI에서 urllib.parse.quote 했으므로)
                            String label = (encodedLabel != null)
                                    ? URLDecoder.decode(encodedLabel, StandardCharsets.UTF_8)
                                    : "정상";
                            String action = (actionStr != null) ? actionStr : "false";

                            try {
                                // ② [프론트용] 메타데이터 먼저 쏴주기! (이벤트 이름: meta)
                                Map<String, String> metaData = new HashMap<>();
                                metaData.put("label", label);
                                metaData.put("action", action);

                                emitter.send(SseEmitter.event()
                                        .name("meta") // 클라이언트는 eventSource.addEventListener('meta', ...) 로 받음
                                        .data(metaData));

                            } catch (IOException e) {
                                emitter.completeWithError(e);
                                return; // 에러나면 종료
                            }

                            Flux<DataBuffer> bodyFlux = entity.getBody();
                            if (bodyFlux != null) {
                                bodyFlux.subscribe(
                                    buffer -> {
                                        try {
                                            // 1. 바이트를 문자열로 변환 (여기엔 공백 포함됨)
                                            String chunk = buffer.toString(StandardCharsets.UTF_8);

                                            if (!chunk.isEmpty()) {
                                                // 🌟 [핵심 수정] 그냥 보내지 말고 JSON으로 포장!
                                                // 예: " " -> {"content": " "}
                                                Map<String, String> data = new HashMap<>();
                                                data.put("content", chunk);

                                                String jsonChunk = objectMapper.writeValueAsString(data);

                                                // 2. JSON 형태의 문자열을 전송
                                                emitter.send(SseEmitter.event().name("message").data(jsonChunk));

                                                // (DB 저장용 빌더에는 원본 글자만 쌓기)
                                                fullContentBuilder.append(chunk);
                                            }
                                        } catch (IOException e) {
                                            // 에러 처리
                                        } finally {
                                            // ★ 중요: 다 쓴 버퍼는 메모리 해제해줘야 함! (안 하면 메모리 누수)
                                            DataBufferUtils.release(buffer);
                                        }
                                        },
                                        emitter::completeWithError, // 에러 발생 시
                                        () -> {
                                            // ⑤ 완료 시 (onComplete) -> DB 저장
                                            String finalContent = fullContentBuilder.toString();

                                            // 봇 메시지 저장 (메타데이터 활용 가능)
                                            ChatbotResponse finalResponse = new ChatbotResponse(finalContent, label, action);

                                            // 상태 업데이트 및 DB 저장
                                            updateStatus(userId, userContext, finalResponse);
                                            saveBotMessageSync(userId, session, finalContent);

                                            emitter.complete(); // 연결 종료
                                        }
                                );
                            }
                        },
                        emitter::completeWithError // WebClient 자체 에러 시
                );
    }

    private ChatSession getOrCreateSession(Long userId) {

        return chatSessionRepository
                .findTopByYouth_User_IdOrderByCreatedAtDesc(userId)
                .orElseGet(() -> createNewSession(userId));
    }

    private ChatSession createNewSession(Long userId) {
        YouthProfile youth = youthProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        ChatSession session = ChatSession.builder()
                .youth(youth)
                .build();

        return chatSessionRepository.save(session);
    }

    private UserChatContext buildUserContext(Long userId) {
        // Redis에서 가져온 Object 리스트를 DTO 리스트로 변환
        List<ChatHistoryResponse> history = fetchFromRedis(userId)
                .orElseGet(Collections::emptyList);

        return new UserChatContext(
                userId,
                redisChatbotService.getUserStatus(userId),
                history // List<Object> 대신 List<ChatHistoryResponse> 전달
        );
    }

//    private ChatbotResponse requestToAI(String content, UserChatContext context) {
//
//        ChatbotRequest aiRequest = ChatbotRequest.builder()
//                .userId(context.getUserId())
//                .message(content)
//                .signal(context.getCurrentSignal())
//                .currents(context.getFormattedHistory())
//                .build();
//
//        return aiClient.ask(aiRequest);
//    }

    private void updateStatus(Long userId, UserChatContext context, ChatbotResponse aiResponse) {

        RedisUserStatusDto nextStatus = context.nextStatus(
                aiResponse.getLabel(),
                aiResponse.getAction()
        );

        redisChatbotService.saveUserStatus(userId, nextStatus);
    }

    private ChatMessage saveBotMessageSync(Long userId, ChatSession session, String content) {
        // MySQL 저장 (먼저 해야 ID와 생성 시간이 만들어짐)
        ChatMessage botMsg = ChatMessage.builder()
                .chatSession(session)
                .role(ChatRole.SYSTEM)
                .content(content)
                .build();

        ChatMessage savedMsg = chatbotRepository.save(botMsg);


        ChatHistoryResponse redisDto = new ChatHistoryResponse(
                savedMsg.getId(),
                session.getId(),
                ChatRole.SYSTEM,
                savedMsg.getContent(),
                savedMsg.getCreatedAt().toString()
        );

        redisChatbotService.saveChatMessage(userId, redisDto);

        return savedMsg;
    }






    @Transactional
    public List<ChatHistoryResponse> getChatHistory(Long userId, int page, int size) {

        if (page == 0) {
            return fetchFromRedis(userId)
                    .orElseGet(() -> fetchFromDatabaseAndCache(userId, size));
        }

        return fetchFromDatabaseOnly(userId, page, size);

    }

    private Optional<List<ChatHistoryResponse>> fetchFromRedis(Long userId) {
        List<Object> cachedData = redisChatbotService.getChatHistory(userId);

        if (cachedData == null || cachedData.isEmpty()) {
            return Optional.empty();
        }

        List<ChatHistoryResponse> history = cachedData.stream()
                .map(this::convertObjectToDto)
                .toList();

        return Optional.of(history);
    }


    private List<ChatHistoryResponse> fetchFromDatabaseAndCache(Long userId, int size) {
        ChatSession session = getOrCreateSession(userId);

        Pageable pageable = PageRequest.of(0, size);
        List<ChatMessage> entities = chatbotRepository.findByChatSession_IdOrderByCreatedAtDesc(session.getId(), pageable);

        if (entities.isEmpty()) return Collections.emptyList();

        List<ChatHistoryResponse> sortedHistory = mapAndSortMessages(entities);

        redisChatbotService.loadHistoryToRedis(userId, sortedHistory);

        return sortedHistory;
    }

    private List<ChatHistoryResponse> fetchFromDatabaseOnly(Long userId, int page, int size) {
        ChatSession session = getOrCreateSession(userId);

        Pageable pageable = PageRequest.of(page, size);

        List<ChatMessage> entities = chatbotRepository.findByChatSession_IdOrderByCreatedAtDesc(session.getId(), pageable);

        return mapAndSortMessages(entities);
    }

    private ChatHistoryResponse convertObjectToDto(Object obj) {
        return objectMapper.convertValue(obj, ChatHistoryResponse.class);
    }

    private List<ChatHistoryResponse> mapAndSortMessages(List<ChatMessage> entities) {
        return entities.stream()
                .map(this::toRedisDto)
                .sorted(Comparator.comparing(ChatHistoryResponse::getCreatedAt)) // 과거 -> 현재 순 정렬
                .toList();
    }

    private ChatHistoryResponse toRedisDto(ChatMessage entity) {
        return ChatHistoryResponse.builder()
                .role(entity.getRole())
                .content(entity.getContent())
                .createdAt(entity.getCreatedAt().toString())
                .messageId(entity.getId())
                .sessionId(entity.getChatSession().getId())
                .build();
    }








}
