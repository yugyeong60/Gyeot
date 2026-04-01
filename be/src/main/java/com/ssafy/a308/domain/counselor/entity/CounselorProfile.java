package com.ssafy.a308.domain.counselor.entity;

import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.global.common.base.BaseTimeEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** 상담사 프로필 관리 테이블 */

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@Table(name = "counselor_profile_tb")
public class CounselorProfile extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "counselor_pk")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_fk", nullable = false)
    private User user;

    @Column(name = "name", length = 100)
    private String name;

    @Column(name = "nickname", length = 100)
    private String nickname;

    @Column(name = "qualification_code", length = 100)
    private String qualificationCode;

    @Column(name = "verified")
    private Boolean verified;

    @Column(name = "url", length = 500)
    private String url;

    public void updateInfo(String name, String nickname, String qualificationCode, String url) {
        this.name = name;
        this.nickname = nickname;
        this.qualificationCode = qualificationCode;
        this.url = url;
    }

    public static CounselorProfile create(
            User user,
            String name,
            String nickname,
            String qualificationCode,
            String url
    ) {
        CounselorProfile p = new CounselorProfile();
        p.user = user;
        p.name = name;
        p.nickname = nickname;
        p.qualificationCode = qualificationCode;
        p.url = url;
        p.verified = Boolean.FALSE;
        return p;
    }

    public void verify() {
        this.verified = Boolean.TRUE;
    }


}
