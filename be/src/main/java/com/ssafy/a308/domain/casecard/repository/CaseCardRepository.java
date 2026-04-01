package com.ssafy.a308.domain.casecard.repository;

import com.ssafy.a308.domain.casecard.entity.CaseCard;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CaseCardRepository extends JpaRepository<CaseCard, Long> {
}
