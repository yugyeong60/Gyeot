package com.ssafy.a308.global.common.code;

import org.springframework.http.HttpStatus;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ErrorCode implements BaseCode {

    // ===== Notification =====
    NOTIFICATION_NOT_FOUND(HttpStatus.NOT_FOUND, "알림을 찾을 수 없습니다"),

    // ===== User =====
    USER_NOT_FOUND(HttpStatus.NOT_FOUND, "사용자를 찾을 수 없습니다."),
    USER_INVALID_ROLE(HttpStatus.FORBIDDEN, "유효하지 않은 사용자 권한입니다."),
    USER_INVALID_STATUS(HttpStatus.CONFLICT, "잘못된 사용자 상태입니다."),
    USER_BLOCKED(HttpStatus.FORBIDDEN, "차단된 사용자입니다."),
    USER_DELETED(HttpStatus.FORBIDDEN, "탈퇴한 사용자입니다."),

    // ===== File =====
    FILE_UPLOAD_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "파일 업로드에 실패했습니다."),

    // ===== Auth =====
    AUTH_UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "인증이 필요합니다."),
    AUTH_FORBIDDEN(HttpStatus.FORBIDDEN, "접근 권한이 없습니다."),

    // ===== Common =====
    BAD_REQUEST(HttpStatus.BAD_REQUEST, "잘못된 요청입니다."),
    NOT_FOUND(HttpStatus.NOT_FOUND, "요청한 자원을 찾을 수 없습니다."),
    METHOD_NOT_ALLOWED(HttpStatus.METHOD_NOT_ALLOWED, "허가되지 않은 HTTP 메소드입니다."),
    INTERNAL_SERVER_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "서버 내부 오류가 발생했습니다."),

    // ===== Counseling =====
    COUNSELING_NOT_FOUND(HttpStatus.NOT_FOUND, "상담을 찾을 수 없습니다."),
    INVALID_COUNSELING_TYPE(HttpStatus.BAD_REQUEST, "상담 유형이 올바르지 않습니다."),
    COUNSELING_NOT_APPLICABLE(HttpStatus.BAD_REQUEST, "현재 상태에서는 상담을 진행할 수 없습니다."),
    COUNSELING_NOT_OPEN(HttpStatus.BAD_REQUEST, "상담이 아직 시작되지 않았습니다."),
    COUNSELING_FULL(HttpStatus.BAD_REQUEST, "상담 정원이 초과되었습니다."),
    COUNSELING_NOT_READY(HttpStatus.BAD_REQUEST, "상담이 시작 가능한 상태가 아닙니다."),
    COUNSELING_NOT_IN_PROGRESS(HttpStatus.BAD_REQUEST, "진행 중인 상담이 아닙니다."),
    COUNSELING_NO_APPROVED_RESERVATION(HttpStatus.BAD_REQUEST, "승인된 예약이 없습니다."),
    COUNSELING_MANAGE_FORBIDDEN(HttpStatus.FORBIDDEN, "상담 관리 권한이 없습니다."),
    COUNSELING_PARTICIPATION_FORBIDDEN(HttpStatus.FORBIDDEN,"해당 상담에 참여할 권한이 없습니다."),
    COUNSELING_FORBIDDEN(HttpStatus.FORBIDDEN, "해당 상담에 접근할 권한이 없습니다."),
    COUNSELING_ACCESS_FORBIDDEN(HttpStatus.FORBIDDEN, "해당 상담 참여자만 접근할 수 있습니다."),

    // ===== Counseling Note =====
    COUNSELING_NOTE_NOT_FOUND(HttpStatus.NOT_FOUND, "상담수첩을 찾을 수 없습니다."),
    COUNSELING_NOTE_FORBIDDEN(HttpStatus.FORBIDDEN, "본인이 작성한 상담수첩만 조회할 수 있습니다."),

    // ===== Counseling Diary =====
    COUNSELING_DIARY_ALREADY_EXISTS(HttpStatus.CONFLICT, "이미 소감문이 작성되었습니다."),
    COUNSELING_DIARY_NOT_FOUND(HttpStatus.NOT_FOUND, "소감문을 찾을 수 없습니다."),

    // ===== Application =====
    APPLICATION_STATUS_INVALID(HttpStatus.BAD_REQUEST, "현재 상담 신청 상태에서는 처리할 수 없습니다."),
    APPLICATION_ALREADY_APPLIED(HttpStatus.BAD_REQUEST, "이미 신청한 상담입니다."),
    APPLICATION_NOT_FOUND(HttpStatus.NOT_FOUND, "상담 신청 내역을 찾을 수 없습니다."),

    // ===== Counselor =====
    COUNSELOR_PROFILE_NOT_FOUND(HttpStatus.NOT_FOUND, "상담사 프로필을 찾을 수 없습니다."),
    COUNSELOR_INVALID_ID(HttpStatus.BAD_REQUEST, "잘못된 counselorId 입니다."),
    COUNSELOR_ALREADY_REGISTERED(HttpStatus.CONFLICT, "이미 상담사로 등록된 사용자입니다."),
    COUNSELOR_PROFILE_ALREADY_EXISTS(HttpStatus.CONFLICT, "이미 상담사 프로필이 존재합니다."),
    COUNSELOR_NOT_FOUND(HttpStatus.NOT_FOUND, "상담사를 찾을 수 없습니다."),
    COUNSELOR_ONLY(HttpStatus.FORBIDDEN, "상담사만 접근할 수 있습니다."),

    // ===== Youth =====
    YOUTH_NOT_FOUND(HttpStatus.NOT_FOUND, "청소년을 찾을 수 없습니다."),
    YOUTH_ONLY(HttpStatus.FORBIDDEN, "청소년만 접근할 수 있습니다."),
    YOUTH_PROFILE_NOT_FOUND(HttpStatus.NOT_FOUND, "청소년 프로필을 찾을 수 없습니다."),

    // ==== Avatar ====
    AVATAR_NOT_FOUND(HttpStatus.NOT_FOUND, "아바타를 찾을 수 없습니다."),

    // ==== CaseCard ====
    CASE_CARD_NOT_FOUND(HttpStatus.NOT_FOUND, "상황카드를 찾을 수 없습니다."),


    // ===== Drawing =====
    DRAWING_TEST_NOT_FOUND(HttpStatus.NOT_FOUND, "그림 심리 검사를 찾을 수 없습니다."),
    DRAWING_TEST_FORBIDDEN(HttpStatus.FORBIDDEN, "해당 그림 심리 검사에 접근할 권한이 없습니다."),
    FILE_DELETE_FAILED(HttpStatus.INTERNAL_SERVER_ERROR, "파일 삭제에 실패했습니다.")
    ;


    private final HttpStatus httpStatus;
    private final String message;
}
