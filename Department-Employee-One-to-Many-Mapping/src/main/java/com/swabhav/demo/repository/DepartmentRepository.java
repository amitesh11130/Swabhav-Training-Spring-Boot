package com.swabhav.demo.repository;

import com.swabhav.demo.model.Department;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface DepartmentRepository extends JpaRepository<Department, Integer> {

    boolean existsByName(String departmentName);

    boolean existsByNameAndIdNot(String departmentName, Integer id);
}