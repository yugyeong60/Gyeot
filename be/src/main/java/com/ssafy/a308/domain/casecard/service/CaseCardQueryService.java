package com.ssafy.a308.domain.casecard.service;

import com.ssafy.a308.domain.casecard.dto.response.CaseCardResponse;
import com.ssafy.a308.domain.casecard.entity.CaseCard;
import com.ssafy.a308.domain.casecard.repository.CaseCardRepository;
import com.ssafy.a308.global.common.code.ErrorCode;
import com.ssafy.a308.global.common.exception.CustomException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CaseCardQueryService {

    private final CaseCardRepository caseCardRepository;

//    상황카드 전체 조회
    public List<CaseCardResponse> getCaseCards() {
        return caseCardRepository.findAll()
                .stream()
                .map(CaseCardResponse::from)
                .toList();
    }

//    상황카드 단건 조회
    public CaseCardResponse getCaseCard(Long cardId) {
        CaseCard card = caseCardRepository.findById(cardId)
                .orElseThrow(() -> new CustomException(ErrorCode.CASE_CARD_NOT_FOUND));

        return CaseCardResponse.from(card);
    }
}
