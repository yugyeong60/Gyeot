package com.ssafy.a308.domain.casecard.controller;

import com.ssafy.a308.domain.casecard.dto.response.CaseCardResponse;
import com.ssafy.a308.domain.casecard.service.CaseCardQueryService;
import com.ssafy.a308.global.common.code.SuccessCode;
import com.ssafy.a308.global.common.dto.ApiResponseBody;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/case-cards")
public class CaseCardController {

    private final CaseCardQueryService caseCardQueryService;

//    상황카드 전체 조회
@Operation(
        summary = "상황카드 목록 조회",
        description = "상황카드 전체 목록을 조회합니다."
)
@GetMapping
    public ApiResponseBody<List<CaseCardResponse>> getCaseCards() {
        return ApiResponseBody.onSuccess(
                SuccessCode.CASE_CARD_LIST_FETCHED,
                caseCardQueryService.getCaseCards()
        );
    }

//  상황카드 단일 조회
@Operation(
        summary = "상황카드 단건 조회",
        description = "cardId에 해당하는 상황카드를 조회합니다."
)
@GetMapping("/{cardId}")
    public ApiResponseBody<CaseCardResponse> getCaseCard(@PathVariable Long cardId) {
        return ApiResponseBody.onSuccess(
                SuccessCode.CASE_CARD_FETCHED,
                caseCardQueryService.getCaseCard(cardId)
        );
    }
}
