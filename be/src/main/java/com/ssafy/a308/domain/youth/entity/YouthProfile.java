package com.ssafy.a308.domain.youth.entity;

import com.ssafy.a308.domain.avatar.entity.Avatar;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import com.ssafy.a308.global.common.enums.Gender;
import com.ssafy.a308.global.common.enums.WorriedCategory;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

/** 사용자 (청소년) 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "youth_profile_tb")
public class YouthProfile extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "youth_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_fk", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "avatar_fk", nullable = false)
    private Avatar avatar;

    @Column(name = "nickname", length = 100)
    private String nickname;

    @Column(name = "age")
    private Integer age;

    @Column(name = "birth")
    private LocalDate birth;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender")
    private Gender gender;

    @Enumerated(EnumType.STRING)
    @Column(name = "category")
    private WorriedCategory category;

    public void updateInfo(Avatar avatar, String nickname, Integer age, LocalDate birth,
                           Gender gender, WorriedCategory category) {
        this.avatar = avatar;
        this.nickname = nickname;
        this.age = age;
        this.birth = birth;
        this.gender = gender;
        this.category = category;
    }

    public static YouthProfile create(User user, Avatar avatar, String nickname, Integer age, LocalDate birth,
                                      Gender gender, WorriedCategory category) {
        YouthProfile p = new YouthProfile();
        p.user = user;
        p.avatar = avatar;
        p.nickname = nickname;
        p.age = age;
        p.birth = birth;
        p.gender = gender;
        p.category = category;
        return p;
    }

    public void updateProfile(String nickname, LocalDate birth, Gender gender, WorriedCategory category, Avatar avatar ) {
        this.nickname = nickname;
        this.birth = birth;
        this.gender = gender;
        this.category = category;
        this.avatar = avatar;
    }

    public void updateAgeFromBirth() {
        if (this.birth == null) return;
        this.age = java.time.Period.between(this.birth, java.time.LocalDate.now()).getYears();
    }



}
