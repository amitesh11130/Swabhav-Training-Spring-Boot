package com.swabhav.demo.service;

import com.swabhav.demo.dto.DepartmentRequestDto;
import com.swabhav.demo.dto.DepartmentResponseDto;
import com.swabhav.demo.dto.EmployeeRequestDto;
import com.swabhav.demo.dto.PageResponseDto;
import com.swabhav.demo.model.Department;
import com.swabhav.demo.exception.DuplicateResourceException;
import com.swabhav.demo.exception.ResourceNotFoundException;
import com.swabhav.demo.repository.DepartmentRepository;
import com.swabhav.demo.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.modelmapper.ModelMapper;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class DepartmentServiceImpl implements DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final ModelMapper modelMapper;

    @Override
    @Transactional
    public DepartmentResponseDto createDepartment(DepartmentRequestDto departmentRequestDto) {
        log.info("Executing service operation: Create Department");

        if (departmentRepository.existsByName(departmentRequestDto.getDepartmentName())) {
            log.warn("Department name already exists: {}", departmentRequestDto.getDepartmentName());
            throw new DuplicateResourceException("Department name already exists: " + departmentRequestDto.getDepartmentName());
        }

        validateEmployeeEmailsForCreate(departmentRequestDto.getEmployees());

        Department department = modelMapper.map(departmentRequestDto, Department.class);
        attachEmployeesToDepartment(department);

        Department savedDepartment = departmentRepository.save(department);
        log.info("Department created successfully with ID: {}", savedDepartment.getId());
        return modelMapper.map(savedDepartment, DepartmentResponseDto.class);
    }

    @Override
    public List<DepartmentResponseDto> getAllDepartments() {
        log.info("Executing service operation: Read All Departments");
        List<Department> departments = departmentRepository.findAll();
        return departments.stream()
                .map(dept -> modelMapper.map(dept, DepartmentResponseDto.class))
                .collect(Collectors.toList());
    }

    @Override
    public PageResponseDto<DepartmentResponseDto> getAllDepartmentsWithPagination(int pageNumber, int pageSize) {
        log.info("Executing service operation: Read Paginated Departments");
        validatePagination(pageNumber, pageSize);

        Pageable pageable = PageRequest.of(pageNumber, pageSize);
        Page<Department> departmentPage = departmentRepository.findAll(pageable);

        List<DepartmentResponseDto> content = departmentPage.getContent().stream()
                .map(dept -> modelMapper.map(dept, DepartmentResponseDto.class))
                .collect(Collectors.toList());

        PageResponseDto<DepartmentResponseDto> responseDto = new PageResponseDto<>();
        responseDto.setContent(content);
        responseDto.setPageNumber(departmentPage.getNumber());
        responseDto.setPageSize(departmentPage.getSize());
        responseDto.setTotalElements(departmentPage.getTotalElements());
        responseDto.setTotalPages(departmentPage.getTotalPages());
        responseDto.setLastPage(departmentPage.isLast());

        return responseDto;
    }

    @Override
    public DepartmentResponseDto getDepartmentById(Integer id) {
        log.info("Executing service operation: Read Department by ID {}", id);
        Department department = findDepartmentById(id);
        return modelMapper.map(department, DepartmentResponseDto.class);
    }

    @Override
    @Transactional
    public DepartmentResponseDto updateDepartment(Integer id, DepartmentRequestDto departmentRequestDto) {
        log.info("Executing service operation: Update Department ID {}", id);
        Department existingDepartment = findDepartmentById(id);

        if (departmentRepository.existsByNameAndIdNot(departmentRequestDto.getDepartmentName(), id)) {
            throw new DuplicateResourceException("Department name already belongs to another department: " + departmentRequestDto.getDepartmentName());
        }

        validateEmployeeEmailsForUpdate(departmentRequestDto.getEmployees(), id);

        existingDepartment.setName(departmentRequestDto.getDepartmentName());
        existingDepartment.setLocation(departmentRequestDto.getLocation());

        existingDepartment.getEmployees().clear();

        Department updatedDataMapping = modelMapper.map(departmentRequestDto, Department.class);
        existingDepartment.getEmployees().addAll(updatedDataMapping.getEmployees());
        attachEmployeesToDepartment(existingDepartment);

        Department savedDepartment = departmentRepository.save(existingDepartment);
        return modelMapper.map(savedDepartment, DepartmentResponseDto.class);
    }

    @Override
    @Transactional
    public void deleteDepartment(Integer id) {
        log.info("Executing service operation: Delete Department ID {}", id);
        Department department = findDepartmentById(id);
        departmentRepository.delete(department);
    }

    private Department findDepartmentById(Integer id) {
        return departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with ID: " + id));
    }

    private void attachEmployeesToDepartment(Department department) {
        if (department.getEmployees() != null) {
            department.getEmployees().forEach(employee -> employee.setDepartment(department));
        }
    }

    private void validateEmployeeEmailsForCreate(List<EmployeeRequestDto> employeeDtos) {
        for (EmployeeRequestDto dto : employeeDtos) {
            if (employeeRepository.existsByEmail(dto.getEmail())) {
                log.warn("Employee email already exists: {}", dto.getEmail());
                throw new DuplicateResourceException("Employee email already exists: " + dto.getEmail());
            }
        }
    }

    private void validateEmployeeEmailsForUpdate(List<EmployeeRequestDto> employeeDtos, Integer currentDeptId) {
        for (EmployeeRequestDto dto : employeeDtos) {
            if (employeeRepository.existsByEmail(dto.getEmail())) {
                boolean targetBelongsToCurrentDept = departmentRepository.findById(currentDeptId)
                        .map(dept -> dept.getEmployees().stream().anyMatch(emp -> emp.getEmail().equals(dto.getEmail())))
                        .orElse(false);

                if (!targetBelongsToCurrentDept) {
                    throw new DuplicateResourceException("Employee email already exists outside current department: " + dto.getEmail());
                }
            }
        }
    }

    private void validatePagination(int pageNumber, int pageSize) {
        if (pageNumber < 0) {
            throw new IllegalArgumentException("Page number must not be negative");
        }
        if (pageSize <= 0) {
            throw new IllegalArgumentException("Page size must be greater than zero");
        }
        if (pageSize > 100) {
            throw new IllegalArgumentException("Page size must not exceed 100");
        }
    }
}
