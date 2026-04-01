package com.ssafy.a308.domain.counselor.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.a308.domain.counselor.dto.request.CounselorInfoRequest;
import com.ssafy.a308.domain.counselor.dto.response.CounselorInfoResponse;
import com.ssafy.a308.domain.counselor.service.CounselorCommandService;
import com.ssafy.a308.domain.counselor.service.CounselorQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/counselor")
public class CounselorInfoController {

    private final CounselorCommandService counselorCommandService;
    private final CounselorQueryService counselorQueryService;

    //    상잠사 추가 정보 기입
    @Operation(
            summary = "상담사 추가 정보 등록",
            description = "상담사 사용자가 최초 회원가입 후 추가 정보를 등록합니다."
    )
    @PostMapping(value = "/info", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponseBody<Void>> saveCounselorInfo(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestPart("request") CounselorInfoRequest request,
            @RequestPart("image") MultipartFile image,
            HttpServletResponse response
    ) {
        counselorCommandService.registerCounselorInfo(
                principal.getUserId(),
                request,
                image,
                response
        );
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.COUNSELOR_INFO_SAVED, null));
    }


    //    상잠사 전체 조회
    @Operation(
            summary = "상담사 목록 조회",
            description = "상담사 목록을 전체 조회합니다. (청소년의 상담 신청 화면 등에서 사용)"
    )
    @GetMapping("/list")
    public ResponseEntity<ApiResponseBody<List<CounselorInfoResponse>>> getCounselorList() {
        List<CounselorInfoResponse> responses = counselorQueryService.getCounselorList();
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.COUNSELOR_LIST_FETCHED, responses));
    }

    //    상담사 단일 조회 (상담사 본인)
    @Operation(
            summary = "상담사 본인 정보 조회",
            description = "로그인한 상담사 본인의 프로필 정보를 조회합니다."
    )
    @GetMapping("/info")
    public ResponseEntity<ApiResponseBody<CounselorInfoResponse>> getMyCounselorInfo(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        CounselorInfoResponse response = counselorQueryService.getMyCounselorInfo(principal.getUserId());
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.COUNSELOR_PROFILE_FETCHED, response));
    }

    //    상담사 단일 조회 (청소년 상담신청시)
    @Operation(
            summary = "상담사 단건 조회",
            description = "청소년이 상담 신청 시, 특정 상담사(counselorId)의 프로필 정보를 조회합니다."
    )
    @GetMapping("/{counselorId}")
    public ResponseEntity<ApiResponseBody<CounselorInfoResponse>> getCounselorProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long counselorId
    ) {
        CounselorInfoResponse response = counselorQueryService.getCounselorProfile(
                principal.getUserId(),
                counselorId
        );
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.COUNSELOR_PROFILE_FETCHED, response));
    }

    //    상담사 정보 수정
    @Operation(
            summary = "상담사 정보 수정",
            description = "상담사 본인의 정보를 수정합니다."
    )
    @PutMapping(value = "/info", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponseBody<CounselorInfoResponse>> updateCounselorInfo(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestPart("request") CounselorInfoRequest request,
            @RequestPart(value = "image", required = false) MultipartFile image
    ) {
        System.out.println(">>> updateCounselorInfo called. image=" + (image == null ? "null" : (image.getOriginalFilename() + ", size=" + image.getSize())));
        CounselorInfoResponse data = counselorCommandService.updateMyCounselorInfo(
                principal.getUserId(),
                request,
                image
        );

        return ResponseEntity.ok(
                ApiResponseBody.onSuccess(SuccessCode.COUNSELOR_INFO_UPDATED, data)
        );
    }

}
