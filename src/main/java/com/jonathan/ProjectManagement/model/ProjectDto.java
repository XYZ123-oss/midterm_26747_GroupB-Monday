package com.jonathan.ProjectManagement.model;

import java.time.LocalDate;
import java.time.LocalDateTime;

public interface ProjectDto {
    Long getId();

    String getName();

    String getDescription();

    LocalDate getStartDate();

    LocalDate getEndDate();

    ProjectStatus getProjectStatus();

    LocalDateTime getCreatedAt();

    LocalDateTime getUpdatedAt();

    // navigation through company
    default LocationDto2 getLocation() {
        return getCompany() != null ? getCompany().getLocation() : null;
    }

    // expose company as well (needed for the default method)
    CompanyDto getCompany();

    User getManager();
}
