package com.ssafy.a308.domain.notification.controller;

import com.ssafy.a308.domain.notification.dto.response.NotificationResponse;
import com.ssafy.a308.domain.notification.entity.Notification;
import com.ssafy.a308.domain.notification.service.NotificationService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/notification")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;

    /**
     * 내 알림 목록 조회 (전체, 최신순)
     */
    @Operation(
            summary = "알림리스트",
            description = "알림리스트를 보내줍니다."
    )
    @GetMapping
    public ResponseEntity<ApiResponseBody<List<NotificationResponse>>> getMyNotifications(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        List<Notification> notifications = notificationService
                .getMyNotifications(user.getUserId());

        List<NotificationResponse> response = notifications.stream()
                .map(NotificationResponse::from)
                .collect(Collectors.toList());

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.NOTIFICATION_RETRIEVED, response)
        );
    }

    /**
     * 내 안읽은 알림 개수 조회
     */
    @Operation(
            summary = "알림 갯수",
            description = "읽지 않는 알림 갯수 조회."
    )
    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponseBody<Map<String, Long>>> getUnreadCount(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        long count = notificationService.getUnreadCount(user.getUserId());

        Map<String, Long> response = new HashMap<>();
        response.put("unreadCount", count);

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.NOTIFICATION_COUNT_RETRIEVED, response)
        );
    }

    /**
     * 내 알림 전체 읽음 처리
     */
    @Operation(
            summary = "알림읽기",
            description = "알림 일괄로 처리해줍니다."
    )
    @PatchMapping("/read-all")
    public ResponseEntity<ApiResponseBody<Void>> markAllAsRead(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        notificationService.markAllAsRead(user.getUserId());
        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.NOTIFICATION_READ, null)
        );
    }

    /**
     * 안읽은 알림 목록 조회
     */
    @Operation(
            summary = "안읽은 알림 리스트",
            description = "안읽은 알림 리스트만 보내줍니다."
    )
    @GetMapping("/unread")
    public ResponseEntity<ApiResponseBody<List<NotificationResponse>>> getMyUnreadNotifications(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        List<Notification> notifications = notificationService
                .getMyUnreadNotifications(user.getUserId());

        List<NotificationResponse> response = notifications.stream()
                .map(NotificationResponse::from)
                .collect(Collectors.toList());

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.NOTIFICATION_RETRIEVED, response)
        );
    }

    /**
     * 알림 하나 읽음 처리
     */
    @Operation(
            summary = "알림 하나 읽기",
            description = "해당 알림 읽기 처리해줍니다."
    )
    @PatchMapping("/read/{notificationId}")
    public ResponseEntity<ApiResponseBody<Void>> markAsRead(
            @AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long notificationId
    ) {
        notificationService.markAsRead(user.getUserId(), notificationId);

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.NOTIFICATION_READ, null)
        );
    }

}