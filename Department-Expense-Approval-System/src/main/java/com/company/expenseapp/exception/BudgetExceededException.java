package com.company.expenseapp.exception;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
public class BudgetExceededException extends RuntimeException {

    private final BigDecimal budgetAmount;
    private final BigDecimal currentApprovedTotal;
    private final BigDecimal claimAmount;
    private final BigDecimal shortfall;

    public BudgetExceededException(String message, BigDecimal budgetAmount,
                                    BigDecimal currentApprovedTotal, BigDecimal claimAmount) {
        super(message);
        this.budgetAmount = budgetAmount;
        this.currentApprovedTotal = currentApprovedTotal;
        this.claimAmount = claimAmount;
        this.shortfall = currentApprovedTotal.add(claimAmount).subtract(budgetAmount);
    }

}