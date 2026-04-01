package com.ssafy.a308.domain.user.service;

import com.ssafy.a308.domain.user.dto.request.UserRequestDTO;
import com.ssafy.a308.domain.user.entity.User;
import com.ssafy.a308.domain.user.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

}

