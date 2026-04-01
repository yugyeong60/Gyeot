package com.ssafy.a308.domain.counseling.signaling.dto;

import lombok.Getter;

@Getter
public class SignalingMessage {
    private Long counselingId;
    private String type; // JOIN | LEAVE
    private String role; // YOUTH | COUNSELOR
}