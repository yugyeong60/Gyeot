package com.ssafy.a308.domain.user.repository;

import com.ssafy.a308.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
}
