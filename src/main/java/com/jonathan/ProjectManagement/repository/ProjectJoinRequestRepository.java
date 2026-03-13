package com.jonathan.ProjectManagement.repository;

import com.jonathan.ProjectManagement.model.ProjectJoinRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProjectJoinRequestRepository extends JpaRepository<ProjectJoinRequest, Long> {
    List<ProjectJoinRequest> findByProjectId(Long projectId);

    List<ProjectJoinRequest> findByProjectManagerId(Long managerId);

    List<ProjectJoinRequest> findByUserId(Long userId);

    long countByStatus(ProjectJoinRequest.Status status);
}
