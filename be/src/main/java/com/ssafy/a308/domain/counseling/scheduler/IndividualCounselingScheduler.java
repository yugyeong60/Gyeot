package com.ssafy.a308.domain.counseling.scheduler;

import com.ssafy.a308.domain.counseling.service.CounselingService;
import lombok.RequiredArgsConstructor;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class IndividualCounselingScheduler {

    private final CounselingService counselingService;

    /**
     * 매주 일요일 00:00에
     * 다음 주 개인 상담 자동 생성
     */
    // 테스트 시에는 이곳의 시간을 수정해주시면 됩니다!
    @Scheduled(cron = "0 0 0 ? * SUN")
    // @Scheduled(cron = "*/10 * * * * ?") // 테스트용 - 10초마다
    public void createNextWeekIndividualCounselings() {
        counselingService.createNextWeekIndividualCounselings();
    }
}