package com.jonathan.ProjectManagement.repository;

import com.jonathan.ProjectManagement.model.ProjectDetail;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ProjectDetailRepository extends JpaRepository<ProjectDetail, Long> {
}