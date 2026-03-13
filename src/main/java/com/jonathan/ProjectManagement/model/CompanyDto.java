package com.jonathan.ProjectManagement.model;

import java.time.LocalDateTime;

public interface CompanyDto {
    Long getCompanyId();

    String getName();

    String getDescription();

    String getIndustry();

    String getWebsite();

    String getContactInfo();

    CompanyStatus getStatus();

    LocalDateTime getCreatedAt();

    LocalDateTime getUpdatedAt();

    LocationDto2 getLocation();

}
