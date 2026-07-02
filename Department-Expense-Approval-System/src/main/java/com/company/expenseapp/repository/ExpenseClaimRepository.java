package com.company.expenseapp.repository;

import com.company.expenseapp.model.ClaimStatus;
import com.company.expenseapp.model.ExpenseClaim;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ExpenseClaimRepository extends JpaRepository<ExpenseClaim, Long> {

    // Fetches all claims for a department within a given month/year,
    // regardless of status — filtering/aggregation by status is done in the service layer via Streams.
    @Query("""
            SELECT e FROM ExpenseClaim e
            WHERE e.department = :department
              AND MONTH(e.expenseDate) = :month
              AND YEAR(e.expenseDate) = :year
            """)
    List<ExpenseClaim> findByDepartmentAndMonthYear(
            @Param("department") String department,
            @Param("month") int month,
            @Param("year") int year
    );

    List<ExpenseClaim> findByDepartmentAndClaimStatus(String department, ClaimStatus claimStatus);
}