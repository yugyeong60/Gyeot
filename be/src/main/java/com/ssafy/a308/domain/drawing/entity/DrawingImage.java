package com.ssafy.a308.domain.drawing.entity;

import com.ssafy.a308.global.common.base.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 그림 심리 검사 - 그림 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "drawing_image_tb")
public class DrawingImage extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "drawing_image_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "drawing_test_fk", nullable = false)
    private DrawingTest drawingTest;

    @Enumerated(EnumType.STRING)
    @Column(name = "type")
    private DrawingType type;

    @Column(name = "url", length = 2048)
    private String url;

    @Column(name = "content", columnDefinition = "TEXT") // 분석 상세 내용 추가
    private String content;

    @Builder
    public DrawingImage(DrawingTest drawingTest, DrawingType type, String url,String content) {
        this.drawingTest = drawingTest;
        this.type = type;
        this.url = url;
        this.content=content;
    }
}
