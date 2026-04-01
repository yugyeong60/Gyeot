package com.ssafy.a308.domain.casecard.dto.response;

import com.ssafy.a308.domain.casecard.entity.CaseCard;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class CaseCardResponse {

    private Long cardId;
    private String url;

    public static CaseCardResponse from(CaseCard card) {
        return CaseCardResponse.builder()
                .cardId(card.getId())
                .url(card.getUrl())
                .build();
    }
}
