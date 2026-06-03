package com.swabhav.demo.controller;

import com.swabhav.demo.dto.DepartmentRequestDto;
import com.swabhav.demo.dto.DepartmentResponseDto;
import com.swabhav.demo.dto.PageResponseDto;
import com.swabhav.demo.service.DepartmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@Slf4j
@RequestMapping("/api/departments")
public class DepartmentController {

    private final DepartmentService departmentService;

    @PostMapping
    public ResponseEntity<DepartmentResponseDto> createDepartment(@Valid @RequestBody DepartmentRequestDto departmentRequestDto) {
        log.info("API request received: POST /api/departments");
        DepartmentResponseDto createdDepartment = departmentService.createDepartment(departmentRequestDto);
        return new ResponseEntity<>(createdDepartment, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<DepartmentResponseDto>> getAllDepartments() {
        log.info("API request received: GET /api/departments");
        List<DepartmentResponseDto> departments = departmentService.getAllDepartments();
        return ResponseEntity.ok(departments);
    }

    @GetMapping("/page")
    public ResponseEntity<PageResponseDto<DepartmentResponseDto>> getAllDepartmentsWithPagination(
            @RequestParam(value = "pageNumber", defaultValue = "0", required = false) int pageNumber,
            @RequestParam(value = "pageSize", defaultValue = "5", required = false) int pageSize) {
        log.info("API request received: GET /api/departments/page?pageNumber={}&pageSize={}", pageNumber, pageSize);
        PageResponseDto<DepartmentResponseDto> paginatedResponse = departmentService.getAllDepartmentsWithPagination(pageNumber, pageSize);
        return ResponseEntity.ok(paginatedResponse);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DepartmentResponseDto> getDepartmentById(@PathVariable("id") Integer id) {
        log.info("API request received: GET /api/departments/{}", id);
        DepartmentResponseDto department = departmentService.getDepartmentById(id);
        return ResponseEntity.ok(department);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DepartmentResponseDto> updateDepartment(
            @PathVariable("id") Integer id,
            @Valid @RequestBody DepartmentRequestDto departmentRequestDto) {
        log.info("API request received: PUT /api/departments/{}", id);
        DepartmentResponseDto updatedDepartment = departmentService.updateDepartment(id, departmentRequestDto);
        return ResponseEntity.ok(updatedDepartment);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDepartment(@PathVariable("id") Integer id) {
        log.info("API request received: DELETE /api/departments/{}", id);
        departmentService.deleteDepartment(id);
        return ResponseEntity.noContent().build();
    }
}