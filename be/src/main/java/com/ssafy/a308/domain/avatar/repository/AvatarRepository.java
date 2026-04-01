package com.ssafy.a308.domain.avatar.repository;

import com.ssafy.a308.domain.avatar.entity.Avatar;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AvatarRepository extends JpaRepository<Avatar, Long> {
}
