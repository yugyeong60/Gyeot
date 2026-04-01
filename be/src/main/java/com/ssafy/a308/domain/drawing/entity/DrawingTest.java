package com.ssafy.a308.domain.drawing.entity;

import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 그림 심리 검사 - 결과 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "drawing_test_tb")
public class DrawingTest extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "drawing_test_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "youth_fk", nullable = false)
    private YouthProfile youth;

    // AI의 분석 요약 (analysis_summary)
    @Column(name = "result", columnDefinition = "TEXT")
    private String result;

    // 종합 심리 평가 (sections[3].content)
    @Column(name = "total_evaluation", columnDefinition = "TEXT")
    private String totalEvaluation;

    @Builder
    public DrawingTest(YouthProfile youth, String result, String totalEvaluation) {
        this.youth = youth;
        this.result = result;
        this.totalEvaluation = totalEvaluation;
    }
}
