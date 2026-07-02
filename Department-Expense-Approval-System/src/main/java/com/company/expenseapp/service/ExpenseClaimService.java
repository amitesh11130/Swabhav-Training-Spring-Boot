package com.company.expenseapp.service;

import com.company.expenseapp.dto.MonthlySummaryDTO;
import com.company.expenseapp.exception.BudgetExceededException;
import com.company.expenseapp.exception.InvalidClaimStateException;
import com.company.expenseapp.exception.ResourceNotFoundException;
import com.company.expenseapp.model.ClaimStatus;
import com.company.expenseapp.model.DepartmentBudget;
import com.company.expenseapp.model.ExpenseClaim;
import com.company.expenseapp.repository.DepartmentBudgetRepository;
import com.company.expenseapp.repository.ExpenseClaimRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ExpenseClaimService {

    private final ExpenseClaimRepository expenseClaimRepository;
    private final DepartmentBudgetRepository departmentBudgetRepository;

    public ExpenseClaimService(ExpenseClaimRepository expenseClaimRepository,
                                DepartmentBudgetRepository departmentBudgetRepository) {
        this.expenseClaimRepository = expenseClaimRepository;
        this.departmentBudgetRepository = departmentBudgetRepository;
    }

    public ExpenseClaim createClaim(ExpenseClaim claim) {
        claim.setClaimStatus(ClaimStatus.PENDING);
        return expenseClaimRepository.save(claim);
    }

    public List<ExpenseClaim> getAllClaims() {
        return expenseClaimRepository.findAll();
    }

    public ExpenseClaim getClaimById(Long id) {
        return expenseClaimRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense claim not found with id: " + id));
    }

    /**
     * Filters claims in-memory via Streams since filters are optional/combinable
     * and the dataset per query is expected to be modest (department-scoped review screens).
     */
    public List<ExpenseClaim> searchClaims(String department, Integer month, Integer year,
                                           ClaimStatus status, String category) {
        return expenseClaimRepository.findAll().stream()
                .filter(c -> department == null || c.getDepartment().equalsIgnoreCase(department))
                .filter(c -> month == null || c.getExpenseDate().getMonthValue() == month)
                .filter(c -> year == null || c.getExpenseDate().getYear() == year)
                .filter(c -> status == null || c.getClaimStatus() == status)
                .filter(c -> category == null || c.getExpenseCategory().equalsIgnoreCase(category))
                .collect(Collectors.toList());
    }

    /**
     * Approves a pending claim only if doing so will not exceed the department's
     * budget for the claim's expense month/year. Rejected claims never count
     * toward budget usage; only already-APPROVED claims (plus this one) are summed.
     */
    @Transactional
    public ExpenseClaim approveClaim(Long claimId, String reviewRemark) {
        ExpenseClaim claim = getClaimById(claimId);

        if (claim.getClaimStatus() != ClaimStatus.PENDING) {
            throw new InvalidClaimStateException(
                    "Only PENDING claims can be approved. Current status: " + claim.getClaimStatus());
        }

        int month = claim.getExpenseDate().getMonthValue();
        int year = claim.getExpenseDate().getYear();
        String department = claim.getDepartment();

        DepartmentBudget budget = departmentBudgetRepository
                .findByDepartmentNameAndBudgetMonthAndBudgetYear(department, month, year)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No budget defined for department '" + department + "' for " + month + "/" + year));

        BigDecimal alreadyApproved = expenseClaimRepository
                .findByDepartmentAndMonthYear(department, month, year)
                .stream()
                .filter(c -> c.getClaimStatus() == ClaimStatus.APPROVED)
                .map(ExpenseClaim::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal projectedTotal = alreadyApproved.add(claim.getAmount());

        if (projectedTotal.compareTo(budget.getBudgetAmount()) > 0) {
            throw new BudgetExceededException(
                    String.format(
                            "Approving this claim would exceed the %s budget for %d/%d. " +
                                    "Budget: %s, Already approved: %s, Claim amount: %s",
                            department, month, year,
                            budget.getBudgetAmount(), alreadyApproved, claim.getAmount()),
                    budget.getBudgetAmount(), alreadyApproved, claim.getAmount());
        }

        claim.setClaimStatus(ClaimStatus.APPROVED);
        claim.setReviewRemark(reviewRemark);
        return expenseClaimRepository.save(claim);
    }

    @Transactional
    public ExpenseClaim rejectClaim(Long claimId, String reviewRemark) {
        ExpenseClaim claim = getClaimById(claimId);

        if (claim.getClaimStatus() != ClaimStatus.PENDING) {
            throw new InvalidClaimStateException(
                    "Only PENDING claims can be rejected. Current status: " + claim.getClaimStatus());
        }

        claim.setClaimStatus(ClaimStatus.REJECTED);
        claim.setReviewRemark(reviewRemark);
        return expenseClaimRepository.save(claim);
    }

    /**
     * Builds an aggregated monthly summary for a department using the Streams API:
     * budget amount, total approved/pending expense, remaining budget, and status counts.
     * Rejected claims are counted but excluded from all monetary totals.
     */
    public MonthlySummaryDTO getMonthlySummary(String department, int month, int year) {
        DepartmentBudget budget = departmentBudgetRepository
                .findByDepartmentNameAndBudgetMonthAndBudgetYear(department, month, year)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No budget defined for department '" + department + "' for " + month + "/" + year));

        List<ExpenseClaim> claims = expenseClaimRepository
                .findByDepartmentAndMonthYear(department, month, year);

        // Group by status once, then derive everything else from the grouped map.
        Map<ClaimStatus, List<ExpenseClaim>> claimsByStatus = claims.stream()
                .collect(Collectors.groupingBy(ExpenseClaim::getClaimStatus));

        BigDecimal totalApproved = claimsByStatus
                .getOrDefault(ClaimStatus.APPROVED, List.of())
                .stream()
                .map(ExpenseClaim::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalPending = claimsByStatus
                .getOrDefault(ClaimStatus.PENDING, List.of())
                .stream()
                .map(ExpenseClaim::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingCount = claimsByStatus.getOrDefault(ClaimStatus.PENDING, List.of()).size();
        long approvedCount = claimsByStatus.getOrDefault(ClaimStatus.APPROVED, List.of()).size();
        long rejectedCount = claimsByStatus.getOrDefault(ClaimStatus.REJECTED, List.of()).size();

        BigDecimal remainingBudget = budget.getBudgetAmount().subtract(totalApproved);

        return new MonthlySummaryDTO(
                department, month, year,
                budget.getBudgetAmount(),
                totalApproved,
                totalPending,
                remainingBudget,
                pendingCount,
                approvedCount,
                rejectedCount
        );
    }
}