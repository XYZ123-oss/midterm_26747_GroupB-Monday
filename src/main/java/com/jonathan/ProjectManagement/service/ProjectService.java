package com.jonathan.ProjectManagement.service;

import com.jonathan.ProjectManagement.exception.DuplicateResourceException;
import com.jonathan.ProjectManagement.exception.ResourceNotFoundException;
import com.jonathan.ProjectManagement.model.*;
import com.jonathan.ProjectManagement.repository.CompanyRepository;
import com.jonathan.ProjectManagement.repository.ProjectJoinRequestRepository;
import com.jonathan.ProjectManagement.repository.ProjectRepository;
import com.jonathan.ProjectManagement.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class ProjectService {

    private final ProjectRepository projectRepo;
    private final CompanyRepository companyRepo;
    private final ProjectJoinRequestRepository joinRequestRepo;
    private final UserRepository userRepo;

    public ProjectService(ProjectRepository projectRepo, CompanyRepository companyRepo,
            ProjectJoinRequestRepository joinRequestRepo, UserRepository userRepo) {
        this.projectRepo = projectRepo;
        this.companyRepo = companyRepo;
        this.joinRequestRepo = joinRequestRepo;
        this.userRepo = userRepo;
    }

    @Transactional(readOnly = true)
    public Page<Project> list(Pageable pageable) {
        return projectRepo.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Project> listByCompany(Long companyId, Pageable pageable) {
        if (!companyRepo.existsById(companyId))
            throw new ResourceNotFoundException("Company id=" + companyId);
        return projectRepo.findByCompanyCompanyId(companyId, pageable);
    }

    @Transactional(readOnly = true)
    public Page<ProjectDto> search(String query, Pageable pageable) {
        return projectRepo.findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query, pageable);
    }

    @Transactional(readOnly = true)
    public Project get(Long id) {
        return projectRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found id=" + id));
    }

    @Transactional(readOnly = true)
    public Project getWithCompany(Long id) {
        return projectRepo.findWithCompanyById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found id=" + id));
    }

    @Transactional(readOnly = true)
    public Project getWithCompanyAndDetail(Long id) {
        return projectRepo.findWithCompanyAndDetailById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found id=" + id));
    }

    @Transactional
    public Project create(Project project) {
        validateBusinessRules(project);
        project.setCreatedAt(LocalDateTime.now());
        project.setUpdatedAt(project.getCreatedAt());

        if (project.getDetail() == null)
            project.setDetail(new ProjectDetail());
        project.getDetail().setProject(project);
        return projectRepo.save(project);
    }

    @Transactional(readOnly = true)
    public Page<ProjectDto> listProjected(Pageable pageable) {
        return projectRepo.findAllProjected(pageable);
    }

    @Transactional
    public Project update(Long id, Project patch) {
        Project existing = get(id);

        if (patch.getName() != null &&
                !existing.getName().equalsIgnoreCase(patch.getName())) {
            checkUniqueName(existing.getCompany().getCompanyId(), patch.getName());
            existing.setName(patch.getName());
        }

        if (patch.getDescription() != null)
            existing.setDescription(patch.getDescription());
        if (patch.getStartDate() != null)
            existing.setStartDate(patch.getStartDate());
        if (patch.getEndDate() != null)
            existing.setEndDate(patch.getEndDate());
        if (patch.getProjectStatus() != null)
            existing.setProjectStatus(patch.getProjectStatus());
        if (patch.getManager() != null)
            existing.setManager(patch.getManager());

        existing.setUpdatedAt(LocalDateTime.now());

        if (patch.getDetail() != null) {
            existing.getDetail().setBudget(patch.getDetail().getBudget());
            existing.getDetail().setRiskLevel(patch.getDetail().getRiskLevel());
            existing.getDetail().setNotes(patch.getDetail().getNotes());
        }

        return existing;
    }

    @Transactional
    public void delete(Long id) {
        if (!projectRepo.existsById(id))
            throw new ResourceNotFoundException("Project not found id=" + id);
        projectRepo.deleteById(id);
    }

    @Transactional
    public Project changeStatus(Long id, ProjectStatus newStatus) {
        Project p = get(id);
        p.setProjectStatus(newStatus);
        p.setUpdatedAt(LocalDateTime.now());
        return projectRepo.save(p);
    }

    @Transactional
    public void bulkStatusUpdate(List<Long> ids, ProjectStatus status) {
        if (ids.isEmpty())
            return;
        projectRepo.bulkUpdateStatus(ids, status);
    }

    @Transactional(readOnly = true)
    public List<Project> overdueProjects() {
        return projectRepo.findByProjectStatusAndEndDateBefore(ProjectStatus.ACTIVE, LocalDate.now());
    }

    @Transactional(readOnly = true)
    public Page<Project> listByManager(Long managerId, String search, Pageable pageable) {
        if (search != null && !search.isBlank()) {
            return projectRepo.searchByManager(managerId, search, pageable);
        }
        return projectRepo.findByManagerId(managerId, pageable);
    }

    @Transactional(readOnly = true)
    public Page<Project> listByUser(Long userId, String search, Pageable pageable) {
        if (search != null && !search.isBlank()) {
            return projectRepo.searchByMember(userId, search, pageable);
        }
        return projectRepo.findByMembersId(userId, pageable);
    }

    @Transactional
    public ProjectJoinRequest requestToJoin(Long projectId, String userEmail) {
        Project project = get(projectId);
        User user = userRepo.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userEmail));

        ProjectJoinRequest request = ProjectJoinRequest.builder()
                .project(project)
                .user(user)
                .status(ProjectJoinRequest.Status.PENDING)
                .build();
        return joinRequestRepo.save(request);
    }

    @Transactional(readOnly = true)
    public List<ProjectJoinRequest> listJoinRequestsForManager(Long managerId) {
        return joinRequestRepo.findByProjectManagerId(managerId);
    }

    @Transactional
    public void approveJoinRequest(Long requestId) {
        ProjectJoinRequest request = joinRequestRepo.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found: " + requestId));

        request.setStatus(ProjectJoinRequest.Status.APPROVED);
        Project project = request.getProject();
        project.getMembers().add(request.getUser());
        projectRepo.save(project);
        joinRequestRepo.save(request);
    }

    @Transactional
    public void rejectJoinRequest(Long requestId) {
        ProjectJoinRequest request = joinRequestRepo.findById(requestId)
                .orElseThrow(() -> new ResourceNotFoundException("Request not found: " + requestId));

        request.setStatus(ProjectJoinRequest.Status.REJECTED);
        joinRequestRepo.save(request);
    }

    private void validateBusinessRules(Project p) {
        if (!companyRepo.existsById(p.getCompany().getCompanyId()))
            throw new ResourceNotFoundException("Company id=" + p.getCompany().getCompanyId());
        checkUniqueName(p.getCompany().getCompanyId(), p.getName());
        if (p.getEndDate() != null && p.getStartDate().isAfter(p.getEndDate()))
            throw new IllegalArgumentException("Start date must be before end date");
    }

    private void checkUniqueName(Long companyId, String name) {
        if (projectRepo.existsByCompanyCompanyIdAndNameIgnoreCase(companyId, name))
            throw new DuplicateResourceException("Project name already exists for this company");
    }

    @Transactional
    public void assignUserToProject(Long projectId, Long userId) {
        Project project = get(projectId);
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        project.getMembers().add(user);
        projectRepo.save(project);
    }

    @Transactional
    public void removeUserFromProject(Long projectId, Long userId) {
        Project project = get(projectId);
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + userId));

        project.getMembers().remove(user);
        projectRepo.save(project);
    }

    @Transactional(readOnly = true)
    public List<User> getProjectMembers(Long projectId) {
        Project project = projectRepo.findWithMembersById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found: " + projectId));
        return new ArrayList<>(project.getMembers());
    }
}