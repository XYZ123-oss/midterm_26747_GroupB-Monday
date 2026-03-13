package com.jonathan.ProjectManagement.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DashboardStatsDto {
    private long totalProjects;
    private long activeProjects;
    private long totalTasks;
    private long completedTasks;
    private long totalUsers;
    private long totalMinutesLogged;
    private long pendingJoinRequests;
    private long pendingTimeLogs;
}
