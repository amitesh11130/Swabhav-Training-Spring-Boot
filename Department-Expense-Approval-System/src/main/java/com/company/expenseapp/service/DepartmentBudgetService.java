package com.company.expenseapp.service;

import com.company.expenseapp.exception.ResourceNotFoundException;
import com.company.expenseapp.model.DepartmentBudget;
import com.company.expenseapp.repository.DepartmentBudgetRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DepartmentBudgetService {

    private final DepartmentBudgetRepository departmentBudgetRepository;

    public DepartmentBudgetService(DepartmentBudgetRepository departmentBudgetRepository) {
        this.departmentBudgetRepository = departmentBudgetRepository;
    }

    public DepartmentBudget createBudget(DepartmentBudget budget) {
        try {
            return departmentBudgetRepository.save(budget);
        } catch (DataIntegrityViolationException ex) {
            throw new IllegalStateException(
                    "A budget already exists for " + budget.getDepartmentName() + " in " +
                    budget.getBudgetMonth() + "/" + budget.getBudgetYear(), ex);
        }
    }

    public List<DepartmentBudget> getAllBudgets() {
        return departmentBudgetRepository.findAll();
    }

    public DepartmentBudget getBudgetById(Long id) {
        return departmentBudgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department budget not found with id: " + id));
    }
}