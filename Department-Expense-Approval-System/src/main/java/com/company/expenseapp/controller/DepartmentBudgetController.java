package com.company.expenseapp.controller;

import com.company.expenseapp.model.DepartmentBudget;
import com.company.expenseapp.service.DepartmentBudgetService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:3000")
@RequestMapping("/api/budgets")
public class DepartmentBudgetController {

    private final DepartmentBudgetService departmentBudgetService;

    public DepartmentBudgetController(DepartmentBudgetService departmentBudgetService) {
        this.departmentBudgetService = departmentBudgetService;
    }

    @PostMapping
    public ResponseEntity<DepartmentBudget> createBudget(@Valid @RequestBody DepartmentBudget budget) {
        DepartmentBudget saved = departmentBudgetService.createBudget(budget);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @GetMapping
    public ResponseEntity<List<DepartmentBudget>> getAllBudgets() {
        return ResponseEntity.ok(departmentBudgetService.getAllBudgets());
    }

    @GetMapping("/{id}")
    public ResponseEntity<DepartmentBudget> getBudgetById(@PathVariable Long id) {
        return ResponseEntity.ok(departmentBudgetService.getBudgetById(id));
    }
}