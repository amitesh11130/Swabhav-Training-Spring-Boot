package com.company.expenseapp.controller;

import com.company.expenseapp.dto.ReviewRequest;
import com.company.expenseapp.model.ClaimStatus;
import com.company.expenseapp.model.ExpenseClaim;
import com.company.expenseapp.service.ExpenseClaimService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api/claims")
public class ExpenseClaimController {

    private final ExpenseClaimService expenseClaimService;

    public ExpenseClaimController(ExpenseClaimService expenseClaimService) {
        this.expenseClaimService = expenseClaimService;
    }

    // Submit an expense claim
    @PostMapping
    public ResponseEntity<ExpenseClaim> submitClaim(@Valid @RequestBody ExpenseClaim claim) {
        ExpenseClaim saved = expenseClaimService.createClaim(claim);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // Review/list claims with optional filters: department, month, year, status, category
    @GetMapping
    public ResponseEntity<List<ExpenseClaim>> getClaims(
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer month,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) ClaimStatus status,
            @RequestParam(required = false) String category) {

        List<ExpenseClaim> claims = expenseClaimService.searchClaims(
                department, month, year, status, category);
        return ResponseEntity.ok(claims);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ExpenseClaim> getClaimById(@PathVariable Long id) {
        return ResponseEntity.ok(expenseClaimService.getClaimById(id));
    }

    // Approve a pending claim, with optional review remark
    @PutMapping("/{id}/approve")
    public ResponseEntity<ExpenseClaim> approveClaim(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) ReviewRequest reviewRequest) {

        String remark = reviewRequest != null ? reviewRequest.getReviewRemark() : null;
        ExpenseClaim approved = expenseClaimService.approveClaim(id, remark);
        return ResponseEntity.ok(approved);
    }

    // Reject a pending claim, with optional review remark
    @PutMapping("/{id}/reject")
    public ResponseEntity<ExpenseClaim> rejectClaim(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) ReviewRequest reviewRequest) {

        String remark = reviewRequest != null ? reviewRequest.getReviewRemark() : null;
        ExpenseClaim rejected = expenseClaimService.rejectClaim(id, remark);
        return ResponseEntity.ok(rejected);
    }
}