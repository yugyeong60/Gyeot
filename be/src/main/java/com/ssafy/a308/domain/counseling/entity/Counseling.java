package com.ssafy.a308.domain.counseling.entity;

import com.ssafy.a308.domain.counselor.entity.CounselorProfile;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/** 상담 관리 테이블 */

import java.time.LocalDate;
import java.time.LocalTime;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "counseling_tb")
public class Counseling extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "counseling_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "counselor_fk", nullable = false)
    private CounselorProfile counselor;

    @Column(name = "title", length = 255)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "type")
    private CounselingType type;

    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private WorriedCategory category;

    @Column(name = "date", nullable = false)
    private LocalDate date;

    @Column(name = "time", nullable = false)
    private LocalTime time;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private CounselingStatus status;

    @Column(name = "counseling_limit")
    private Long limit;

    @Column(name = "is_conducted")
    private Boolean isConducted;

    public boolean isOwnedBy(Long counselorId) {
        return this.counselor != null
                && this.counselor.getId().equals(counselorId);
    }

    public void start() {
        this.status = CounselingStatus.IN_PROGRESS;
    }

    public void complete() {
        this.status = CounselingStatus.COMPLETED;
    }

    public void markConducted() {
        this.isConducted = true;
    }

    public static Counseling createIndividual(
            CounselorProfile counselor,
            LocalDate date,
            LocalTime time
    ) {
        Counseling c = new Counseling();
        c.counselor = counselor;
        c.type = CounselingType.INDIVIDUAL;
        c.date = date;
        c.time = time;
        c.status = CounselingStatus.READY;
        c.isConducted = false;
        return c;
    }

    public static Counseling createGroup(
            CounselorProfile counselor,
            String title,
            WorriedCategory category,
            LocalDate date,
            LocalTime time,
            Long limit
    ) {
        Counseling c = new Counseling();
        c.counselor = counselor;
        c.title = title;
        c.type = CounselingType.GROUP;
        c.category = category;
        c.date = date;
        c.time = time;
        c.limit = limit;
        c.status = CounselingStatus.READY;
        c.isConducted = false;
        return c;
    }
}
