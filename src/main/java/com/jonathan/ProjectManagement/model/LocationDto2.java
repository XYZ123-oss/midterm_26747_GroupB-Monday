package com.jonathan.ProjectManagement.model;

public interface LocationDto2 {
    Long getId();
    String getName();
    String getLevel();
    String getCode();
    LocationDto2 getParent();
}