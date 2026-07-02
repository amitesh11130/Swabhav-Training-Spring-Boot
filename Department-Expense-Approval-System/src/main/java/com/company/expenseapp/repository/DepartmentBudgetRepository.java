package com.company.expenseapp.repository;


import com.company.expenseapp.model.DepartmentBudget;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DepartmentBudgetRepository extends JpaRepository<DepartmentBudget, Long> {

    Optional<DepartmentBudget> findByDepartmentNameAndBudgetMonthAndBudgetYear(
            String departmentName, Integer budgetMonth, Integer budgetYear
    );
}