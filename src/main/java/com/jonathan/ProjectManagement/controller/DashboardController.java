package com.jonathan.ProjectManagement.controller;

import com.jonathan.ProjectManagement.model.*;
import com.jonathan.ProjectManagement.repository.*;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final TimeLogRepository timeLogRepository;
    private final ProjectJoinRequestRepository joinRequestRepository;

    public DashboardController(ProjectRepository projectRepository,
            TaskRepository taskRepository,
            UserRepository userRepository,
            TimeLogRepository timeLogRepository,
            ProjectJoinRequestRepository joinRequestRepository) {
        this.projectRepository = projectRepository;
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.timeLogRepository = timeLogRepository;
        this.joinRequestRepository = joinRequestRepository;
    }

    @GetMapping("/stats")
    public DashboardStatsDto getStats() {
        return DashboardStatsDto.builder()
                .totalProjects(projectRepository.count())
                .activeProjects(projectRepository.countByProjectStatus(ProjectStatus.ACTIVE))
                .totalTasks(taskRepository.count())
                .completedTasks(taskRepository.countByStatus(Task.Status.DONE))
                .totalUsers(userRepository.count())
                .totalMinutesLogged(timeLogRepository.sumTotalMinutes())
                .pendingJoinRequests(joinRequestRepository.countByStatus(ProjectJoinRequest.Status.PENDING))
                .pendingTimeLogs(timeLogRepository.countByStatus(TimeLog.Status.PENDING))
                .build();
    }
}
