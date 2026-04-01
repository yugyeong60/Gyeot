package com.ssafy.a308.global.common.code;

import org.springframework.boot.autoconfigure.graphql.GraphQlProperties;
import org.springframework.http.HttpStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum SuccessCode implements BaseCode {

    // ===== 그림 =====
    DRAWING_TEST_CREATED(HttpStatus.CREATED, "그림 심리 검사가 생성되었습니다."),
    DRAWING_TEST_RETRIEVED(HttpStatus.OK, "그림 심리 검사 조회에 성공했습니다."),
    DRAWING_TEST_LIST_RETRIEVED(HttpStatus.OK, "그림 심리 검사 목록 조회에 성공했습니다."),
    DRAWING_TEST_DELETED(HttpStatus.OK, "그림 심리 검사가 삭제되었습니다."),

    // ===== Notification =====
    NOTIFICATION_RETRIEVED(HttpStatus.OK, "알림 목록을 조회했습니다"),
    NOTIFICATION_READ(HttpStatus.OK, "알림을 읽음 처리했습니다"),
    NOTIFICATION_COUNT_RETRIEVED(HttpStatus.OK, "알림 개수를 조회했습니다"),


    // ===== Auth =====
    LOGIN_SUCCESS(HttpStatus.OK, "로그인이 완료되었습니다."),
    LOGOUT_SUCCESS(HttpStatus.OK, "로그아웃이 완료되었습니다."),

    // ===== Common =====
    OK(HttpStatus.OK, "요청이 성공했습니다."),
    CREATED(HttpStatus.CREATED, "생성에 성공했습니다."),

    // ===== Counselor =====
    COUNSELOR_INFO_SAVED(HttpStatus.OK, "상담사 정보가 성공적으로 저장되었습니다."),
    COUNSELOR_LIST_FETCHED(HttpStatus.OK, "상담사 목록 조회에 성공했습니다."),
    COUNSELOR_PROFILE_FETCHED(HttpStatus.OK, "상담사 프로필 조회에 성공했습니다."),
    COUNSELOR_INFO_UPDATED(HttpStatus.OK, "상담사 정보가 성공적으로 수정되었습니다."),
    COUNSELOR_ENTERED(HttpStatus.OK, "상담사가 상담에 입장했습니다."),

    // ===== Counseling =====
    COUNSELING_APPLIED(HttpStatus.OK, "상담이 성공적으로 예약되었습니다."),
    COUNSELING_OPENED(HttpStatus.OK, "상담이 시작되었습니다."),
    COUNSELING_CLOSED(HttpStatus.OK, "상담이 종료되었습니다."),
    COUNSELING_CREATED(HttpStatus.CREATED, "상담이 생성되었습니다."),
    COUNSELING_GROUP_LIST_FETCHED(HttpStatus.OK, "집단 상담 목록 조회 성공"),
    COUNSELING_APPROVED_YOUTH_LIST_FETCHED(HttpStatus.OK, "상담 승인된 청소년 목록 조회 성공"),
    COUNSELING_APPROVED_YOUTH_FETCHED(HttpStatus.OK, "상담 승인된 청소년 목록 조회 성공"),
    COUNSELING_COMPLETED_LIST_FETCHED(HttpStatus.OK, "완료된 상담 목록 조회 성공"),
    COUNSELING_ONGOING_LIST_FETCHED(HttpStatus.OK, "진행 중 상담 목록 조회 성공"),
    COUNSELING_APPLICATION_APPROVED(HttpStatus.OK, "상담 신청이 승인되었습니다."),
    COUNSELING_APPLICATION_REJECTED(HttpStatus.OK, "상담 신청이 거절되었습니다."),
    COUNSELING_ENTERED(HttpStatus.OK, "상담에 입장했습니다."),
    COUNSELING_LEFT(HttpStatus.OK, "상담에서 퇴장했습니다."),
    COUNSELING_INDIVIDUAL_AVAILABLE_LIST_FETCHED(HttpStatus.OK, "예약 가능한 개인 상담 목록을 조회했습니다."),

    // ===== Counseling Note =====
    COUNSELING_NOTE_LIST_FETCHED(HttpStatus.OK, "상담수첩 목록 조회 성공"),
    COUNSELING_NOTE_FETCHED(HttpStatus.OK, "상담수첩 단건 조회 성공"),
    COUNSELING_NOTE_CREATED(HttpStatus.CREATED, "상담수첩이 성공적으로 작성되었습니다."),
    COUNSELING_NOTE_UPDATED(HttpStatus.OK, "상담수첩이 성공적으로 수정되었습니다."),
    COUNSELING_NOTE_DELETED(HttpStatus.OK, "상담수첩이 성공적으로 삭제되었습니다."),

    // ===== Counseling Diary =====
    COUNSELING_DIARY_FETCHED(HttpStatus.OK, "소감문 조회에 성공했습니다."),
    COUNSELING_DIARY_CREATED(HttpStatus.CREATED, "소감문이 성공적으로 작성되었습니다."),
    COUNSELING_DIARY_UPDATED(HttpStatus.OK, "소감문이 성공적으로 수정되었습니다."),

    // ===== Youth =====
    YOUTH_COUNSELING_LIST_FETCHED(HttpStatus.OK, "청소년 상담 예약 내역 조회 성공"),
    YOUTH_COUNSELING_COMPLETED_LIST_FETCHED(HttpStatus.OK, "청소년 완료된 상담 목록 조회 성공"),
    YOUTH_INFO_SAVED(HttpStatus.OK, "청소년 정보가 성공적으로 저장되었습니다."),
    YOUTH_PROFILE_FOUND(HttpStatus.OK, "청소년 프로필 조회에 성공했습니다."),
    YOUTH_PROFILE_UPDATED(HttpStatus.OK, "청소년 프로필이 성공적으로 수정되었습니다."),

    // ==== CaseCard ====
    CASE_CARD_LIST_FETCHED(HttpStatus.OK, "상황카드 목록 조회에 성공했습니다."),
    CASE_CARD_FETCHED(HttpStatus.OK, "상황카드 단건 조회에 성공했습니다."),

    // ===== Chatbot =====
    CHAT_SUCCESS(HttpStatus.OK, "메세지가 정상적으로 전달되고 응답받았습니다.");


    private final HttpStatus httpStatus;
    private final String message;
}
