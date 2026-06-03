package com.swabhav.demo.dto;


import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DepartmentRequestDto {

    @NotNull(message = "Department name is required")
    @JsonProperty("dept_name")
    private String departmentName;

    @NotNull(message = "Location is required")
    private String location;

    @NotEmpty(message = "Employees list must contain at least one employee")
    @Valid
    private List<EmployeeRequestDto> employees;
}
