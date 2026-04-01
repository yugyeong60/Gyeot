package com.ssafy.a308.domain.record.entity;

import com.ssafy.a308.domain.counseling.entity.Counseling;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** (청소년) 상담일지 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "counseling_diary_tb")
public class CounselingDiary extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "counseling_diary_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "counseling_fk", nullable = false)
    private Counseling counseling;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "youth_fk", nullable = false)
    private YouthProfile youth;

    @Column(name = "record", columnDefinition = "TEXT")
    private String record;

    @Builder
    private CounselingDiary(Counseling counseling, YouthProfile youth, String record) {
        this.counseling = counseling;
        this.youth = youth;
        this.record = record;
    }

    public void updateRecord(String record) {
        this.record = record;
    }
}
