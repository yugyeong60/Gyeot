package com.ssafy.a308.domain.drawing.service;

import com.ssafy.a308.domain.drawing.dto.request.CreateDrawingTestRequest;
import com.ssafy.a308.domain.drawing.dto.response.DrawingImageResponse;
import com.ssafy.a308.domain.drawing.dto.response.DrawingTestListResponse;
import com.ssafy.a308.domain.drawing.dto.response.DrawingTestResponse;
import com.ssafy.a308.domain.drawing.entity.DrawingImage;
import com.ssafy.a308.domain.drawing.entity.DrawingTest;
import com.ssafy.a308.domain.drawing.repository.DrawingImageRepository;
import com.ssafy.a308.domain.drawing.repository.DrawingTestRepository;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.domain.youth.repository.YouthProfileRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import com.ssafy.a308.global.infra.s3.S3Service;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DrawingTestService {

    private final DrawingTestRepository drawingTestRepository;
    private final DrawingImageRepository drawingImageRepository;
    private final YouthProfileRepository youthProfileRepository;
    private final S3Service s3Service;

    /** 그림 심리 검사 생성 및 저장 */
    @Transactional
    public DrawingTestResponse createDrawingTest(
            Long userId,
            CreateDrawingTestRequest request,
            List<MultipartFile> images
    ) {
        validateDrawingTestRequest(request, images);

        YouthProfile youth = findYouthProfileByUserId(userId);

        // 1. 결과 요약 및 종합 심리 평가 저장
        DrawingTest savedDrawingTest = saveDrawingTest(youth, request);

        // 2. S3 업로드 및 개별 그림 분석 상세(content) 저장
        List<DrawingImage> savedImages = uploadAndSaveDrawingImages(savedDrawingTest, request, images);

        return buildDrawingTestResponse(savedDrawingTest, savedImages);
    }

    /** 그림 심리 검사 상세 조회 */
    public DrawingTestResponse getDrawingTest(Long userId, Long drawingTestId) {
        YouthProfile youth = findYouthProfileByUserId(userId);
        DrawingTest drawingTest = findDrawingTestById(drawingTestId);

        validateOwnership(youth, drawingTest);

        List<DrawingImage> images = drawingImageRepository.findByDrawingTest(drawingTest);

        return buildDrawingTestResponse(drawingTest, images);
    }

    /** 그림 심리 검사 리스트 조회 */
    public List<DrawingTestListResponse> getDrawingTestList(Long userId) {
        findYouthProfileByUserId(userId);

        List<DrawingTest> drawingTests = drawingTestRepository
                .findByYouth_UserIdOrderByCreatedAtDesc(userId);

        return drawingTests.stream()
                .map(DrawingTestListResponse::from)
                .collect(Collectors.toList());
    }

    /** 그림 심리 검사 삭제 */
    @Transactional
    public void deleteDrawingTest(Long userId, Long drawingTestId) {
        YouthProfile youth = findYouthProfileByUserId(userId);
        DrawingTest drawingTest = findDrawingTestById(drawingTestId);

        validateOwnership(youth, drawingTest);

        List<DrawingImage> images = drawingImageRepository.findByDrawingTest(drawingTest);
        deleteS3Images(images);

        drawingImageRepository.deleteAll(images);
        drawingTestRepository.delete(drawingTest);
    }

    // --- Private Helper Methods ---

    private DrawingTest saveDrawingTest(YouthProfile youth, CreateDrawingTestRequest request) {
        DrawingTest drawingTest = DrawingTest.builder()
                .youth(youth)
                .result(request.getResult())
                .totalEvaluation(request.getTotalEvaluation()) // DTO에서 꺼내서 저장
                .build();

        return drawingTestRepository.save(drawingTest);
    }

    private List<DrawingImage> uploadAndSaveDrawingImages(
            DrawingTest drawingTest,
            CreateDrawingTestRequest request,
            List<MultipartFile> images
    ) {
        List<DrawingImage> drawingImages = new ArrayList<>();

        for (int i = 0; i < images.size(); i++) {
            MultipartFile imageFile = images.get(i);
            String imageUrl = s3Service.uploadFile(imageFile, "drawings");

            DrawingImage drawingImage = DrawingImage.builder()
                    .drawingTest(drawingTest)
                    .type(request.getImageInfos().get(i).getType())
                    .url(imageUrl)
                    .content(request.getImageInfos().get(i).getContent()) // 개별 상세 내용 매핑
                    .build();

            drawingImages.add(drawingImage);
        }

        return drawingImageRepository.saveAll(drawingImages);
    }

    private DrawingTestResponse buildDrawingTestResponse(DrawingTest drawingTest, List<DrawingImage> images) {
        List<DrawingImageResponse> imageResponses = images.stream()
                .map(DrawingImageResponse::from)
                .collect(Collectors.toList());

        return DrawingTestResponse.from(drawingTest, imageResponses);
    }

    private DrawingTest findDrawingTestById(Long drawingTestId) {
        return drawingTestRepository.findById(drawingTestId)
                .orElseThrow(() -> new CustomException(ErrorCode.DRAWING_TEST_NOT_FOUND));
    }

    private YouthProfile findYouthProfileByUserId(Long userId) {
        return youthProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.YOUTH_PROFILE_NOT_FOUND));
    }

    private void validateOwnership(YouthProfile youth, DrawingTest drawingTest) {
        if (!drawingTest.getYouth().getId().equals(youth.getId())) {
            throw new CustomException(ErrorCode.DRAWING_TEST_FORBIDDEN);
        }
    }

    private void validateDrawingTestRequest(CreateDrawingTestRequest request, List<MultipartFile> images) {
        if (request.getImageInfos().size() != 3 || images.size() != 3) {
            throw new CustomException(ErrorCode.BAD_REQUEST);
        }
    }

    private void deleteS3Images(List<DrawingImage> images) {
        for (DrawingImage image : images) {
            s3Service.deleteFile(image.getUrl());
        }
    }
}