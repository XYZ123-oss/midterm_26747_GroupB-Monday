package com.jonathan.ProjectManagement.service;
import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.jonathan.ProjectManagement.exception.ResourceNotFoundException;
import com.jonathan.ProjectManagement.model.Project;
import com.jonathan.ProjectManagement.model.ProjectDetail;
import com.jonathan.ProjectManagement.repository.ProjectDetailRepository;
import com.jonathan.ProjectManagement.repository.ProjectRepository;

@Service
public class ProjectDetailService {

    private final ProjectDetailRepository projectDetailRepository;
    private final ProjectRepository projectRepo;;



    public ProjectDetailService(ProjectDetailRepository projectDetailRepository, ProjectRepository projectRepo) {
        this.projectDetailRepository = projectDetailRepository;
        this.projectRepo = projectRepo;
    }
    

    @Transactional(readOnly = true)
    public Optional<ProjectDetail> get(Long projectId) {
        return projectDetailRepository.findById(projectId);
    }

    @Transactional
    public ProjectDetail create(Long projectId, ProjectDetail dto) {
    Project project = projectRepo.findById(projectId)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                    "Project " + projectId + " not found"));

    dto.setProject(project);

    Optional<ProjectDetail> existing = projectDetailRepository.findById(projectId);
    if (existing.isPresent()) {
       
        ProjectDetail ed = existing.get();
        ed.setBudget(dto.getBudget());
        ed.setRiskLevel(dto.getRiskLevel());
        ed.setNotes(dto.getNotes());
        return ed;        
    } else {
        return projectDetailRepository.save(dto); 
    }
}

    @Transactional
    public ProjectDetail update(Long projectId, ProjectDetail projectDetail) {
        ProjectDetail existing = get(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("ProjectDetail not found projectId=" + projectId));

        if (projectDetail.getBudget() != null) {
            existing.setBudget(projectDetail.getBudget());
        }
        if (projectDetail.getRiskLevel() != null) {
            existing.setRiskLevel(projectDetail.getRiskLevel());
        }
        if (projectDetail.getNotes() != null) {
            existing.setNotes(projectDetail.getNotes());
        }

        return projectDetailRepository.save(existing);
    }

    @Transactional
    public void delete(Long projectId) {
        if (!projectDetailRepository.existsById(projectId))
            throw new ResourceNotFoundException("ProjectDetail not found projectId=" + projectId);
        projectDetailRepository.deleteById(projectId);
    }
}