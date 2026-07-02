package com.company.expenseapp.controller;

import com.company.expenseapp.dto.MonthlySummaryDTO;
import com.company.expenseapp.service.ExpenseClaimService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api/summary")
public class FinanceSummaryController {

    private final ExpenseClaimService expenseClaimService;

    public FinanceSummaryController(ExpenseClaimService expenseClaimService) {
        this.expenseClaimService = expenseClaimService;
    }

    // Fetch the monthly finance summary for a department
    @GetMapping
    public ResponseEntity<MonthlySummaryDTO> getMonthlySummary(
            @RequestParam String department,
            @RequestParam int month,
            @RequestParam int year) {

        MonthlySummaryDTO summary = expenseClaimService.getMonthlySummary(department, month, year);
        return ResponseEntity.ok(summary);
    }
}