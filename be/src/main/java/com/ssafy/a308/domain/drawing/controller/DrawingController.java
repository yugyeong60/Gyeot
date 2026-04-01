package com.ssafy.a308.domain.drawing.controller;

import com.ssafy.a308.domain.drawing.dto.request.CreateDrawingTestRequest;
import com.ssafy.a308.domain.drawing.dto.response.DrawingTestListResponse;
import com.ssafy.a308.domain.drawing.dto.response.DrawingTestResponse;
import com.ssafy.a308.domain.drawing.service.DrawingTestService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import com.ssafy.a308.global.security.auth.UserPrincipal;
import io.swagger.v3.oas.annotations.Operation;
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
@RequestMapping("/drawing")
public class DrawingController {

    private final DrawingTestService drawingTestService;

    @Operation(
            summary ="그림 심리 검사 테스트 저장",
            description = "그림 3개와 결과가 저장됩니다."
    )
    @PostMapping(value = "/save", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponseBody<DrawingTestResponse>> createDrawingTest(
            @AuthenticationPrincipal UserPrincipal user,
            @Valid @RequestPart("request") CreateDrawingTestRequest request,
            @RequestPart("images") List<MultipartFile> images
    ) {
        DrawingTestResponse response = drawingTestService.createDrawingTest(
                user.getUserId(),
                request,
                images
        );
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.DRAWING_TEST_CREATED, response));
    }

    @Operation(
            summary ="그림 심리 검사 테스트 상세보기",
            description = "상세보기를 제공합니다"
    )
    @GetMapping("/{drawingTestId}")
    public ResponseEntity<ApiResponseBody<DrawingTestResponse>> getDrawingTest(
            @AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long drawingTestId
    ) {
        DrawingTestResponse response = drawingTestService.getDrawingTest(user.getUserId(), drawingTestId);
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.DRAWING_TEST_RETRIEVED, response));
    }

    @Operation(
            summary ="그림 심리 검사 테스트 리스트",
            description = "{날짜} 결과입니다. 제공"
    )
    @GetMapping
    public ResponseEntity<ApiResponseBody<List<DrawingTestListResponse>>> getDrawingTestList(
            @AuthenticationPrincipal UserPrincipal user
    ) {
        List<DrawingTestListResponse> response = drawingTestService.getDrawingTestList(user.getUserId());
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.DRAWING_TEST_LIST_RETRIEVED, response));
    }

    @Operation(
            summary ="그림 심리 검사 테스트 삭제",
            description = "삭제 메서드입니다."
    )
    @DeleteMapping("/{drawingTestId}")
    public ResponseEntity<ApiResponseBody<Void>> deleteDrawingTest(
            @AuthenticationPrincipal UserPrincipal user,
            @PathVariable Long drawingTestId
    ) {
        drawingTestService.deleteDrawingTest(user.getUserId(), drawingTestId);
        return ResponseEntity.ok(ApiResponseBody.onSuccess(SuccessCode.DRAWING_TEST_DELETED, null));
    }
}