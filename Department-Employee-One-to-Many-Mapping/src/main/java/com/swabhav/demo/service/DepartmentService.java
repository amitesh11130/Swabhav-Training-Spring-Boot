package com.swabhav.demo.service;


import com.swabhav.demo.dto.DepartmentRequestDto;
import com.swabhav.demo.dto.DepartmentResponseDto;
import com.swabhav.demo.dto.PageResponseDto;

import java.util.List;

public interface DepartmentService {

    DepartmentResponseDto createDepartment(DepartmentRequestDto departmentRequestDto);

    List<DepartmentResponseDto> getAllDepartments();

    PageResponseDto<DepartmentResponseDto> getAllDepartmentsWithPagination(int pageNumber, int pageSize);

    DepartmentResponseDto getDepartmentById(Integer id);

    DepartmentResponseDto updateDepartment(Integer id, DepartmentRequestDto departmentRequestDto);

    void deleteDepartment(Integer id);
}
