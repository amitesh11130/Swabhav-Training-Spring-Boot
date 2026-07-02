package com.company.expenseapp.dto;

import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ReviewRequest {

    @Size(max = 500, message = "Review remark must not exceed 500 characters")
    private String reviewRemark;

}