package com.ssafy.a308.global.infra.s3;

import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import io.awspring.cloud.s3.S3Exception;
import io.awspring.cloud.s3.S3Template;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;

import java.io.IOException;
import java.io.InputStream;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class S3Service {

    private final S3Template s3Template;
    private final S3Client s3Client;

    @Value("${spring.cloud.aws.s3.bucket}")
    private String bucket;

    public String uploadFile(MultipartFile file, String directory) {
        if (file == null || file.isEmpty()) {
            return null;
        }

        String originalFilename = file.getOriginalFilename();
        String key = directory + "/" + UUID.randomUUID() + "_" + originalFilename;

        try (InputStream inputStream = file.getInputStream()) {

            // 1. 파일 업로드 (메타데이터 등은 S3Template이 내부적으로 처리)
            s3Template.upload(bucket, key, inputStream);

            // 2. 업로드된 파일의 URL 반환
            // 방법 A: S3Template으로 URL 가져오기 (권한 설정에 따라 서명된 URL일 수 있음)
            return s3Template.download(bucket, key).getURL().toString();

            // 방법 B: 만약 public 읽기 권한이 있는 버킷이라면 직접 문자열 조합이 더 빠를 수 있음
            // return "https://" + bucket + ".s3.amazonaws.com/" + key;

        } catch (IOException e) {
            log.error("File Upload IO Error", e);
            throw new CustomException(ErrorCode.FILE_UPLOAD_FAILED);
        } catch (S3Exception e) { // AWS S3 전용 예외 처리
            log.error("AWS S3 Upload Error", e);
            throw new CustomException(ErrorCode.FILE_UPLOAD_FAILED);
        }
    }

    public void deleteFile(String url) {
        try {
            // URL에서 key 추출
            String key = url.substring(url.indexOf(bucket) + bucket.length() + 1);

            DeleteObjectRequest request = DeleteObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .build();

            s3Client.deleteObject(request);
        } catch (Exception e) {
            log.error("S3 File Delete Error", e);
            throw new CustomException(ErrorCode.FILE_DELETE_FAILED);
        }
    }
}