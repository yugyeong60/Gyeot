package com.ssafy.a308.domain.youth.repository;

import com.ssafy.a308.domain.counseling.entity.UserCounseling;
import com.ssafy.a308.domain.youth.entity.YouthProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface YouthProfileRepository extends JpaRepository<YouthProfile, Long> {
    Optional<YouthProfile> findByUserId(Long userId);

//    user id로 청소년 프로필 찾기 + 아바타 찾기 한 번에
    @Query("""
        select yp
        from YouthProfile yp
        left join fetch yp.avatar
        where yp.user.id = :userId
    """)
    Optional<YouthProfile> findByUserIdWithAvatar(@Param("userId") Long userId);

}
