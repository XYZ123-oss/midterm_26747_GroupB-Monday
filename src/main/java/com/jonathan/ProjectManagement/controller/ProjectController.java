package com.jonathan.ProjectManagement.controller;

import com.jonathan.ProjectManagement.model.Project;
import com.jonathan.ProjectManagement.model.ProjectDto;
import com.jonathan.ProjectManagement.model.ProjectJoinRequest;
import com.jonathan.ProjectManagement.model.ProjectStatus;
import com.jonathan.ProjectManagement.model.User;
import com.jonathan.ProjectManagement.service.ProjectService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @GetMapping
    public Page<ProjectDto> list(@RequestParam(required = false) String search, Pageable pageable) {
        if (search != null && !search.isBlank()) {
            return projectService.search(search, pageable);
        }
        return projectService.listProjected(pageable);
    }

    @GetMapping(params = "companyId")
    public Page<Project> listByCompany(@RequestParam Long companyId, Pageable pageable) {
        return projectService.listByCompany(companyId, pageable);
    }

    @GetMapping("/{id}")
    public Project get(@PathVariable Long id) {
        return projectService.get(id);
    }

    @GetMapping("/{id}/company")
    public Project getWithCompany(@PathVariable Long id) {
        return projectService.getWithCompany(id);
    }

    @GetMapping("/{id}/full")
    public Project getWithCompanyAndDetail(@PathVariable Long id) {
        return projectService.getWithCompanyAndDetail(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Project create(@Validated @RequestBody Project project) {
        return projectService.create(project);
    }

    @PutMapping("/{id}")
    public Project update(@PathVariable Long id, @Validated @RequestBody Project project) {
        return projectService.update(id, project);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        projectService.delete(id);
    }

    @PatchMapping("/{id}/status")
    public Project changeStatus(@PathVariable Long id, @RequestParam ProjectStatus status) {
        return projectService.changeStatus(id, status);
    }

    @PostMapping("/bulk/status")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void bulkStatusUpdate(@RequestParam ProjectStatus status, @RequestBody List<Long> ids) {
        projectService.bulkStatusUpdate(ids, status);
    }

    @GetMapping("/overdue")
    public List<Project> overdueProjects() {
        return projectService.overdueProjects();
    }

    @GetMapping("/my-created")
    public Page<Project> myCreatedProjects(@RequestParam Long managerId,
            @RequestParam(required = false) String search,
            Pageable pageable) {
        return projectService.listByManager(managerId, search, pageable);
    }

    @GetMapping("/my-projects")
    public Page<Project> myProjects(@RequestParam Long userId,
            @RequestParam(required = false) String search,
            Pageable pageable) {
        return projectService.listByUser(userId, search, pageable);
    }

    @PostMapping("/{id}/join")
    public ProjectJoinRequest joinProject(@PathVariable Long id, Principal principal) {
        return projectService.requestToJoin(id, principal.getName());
    }

    @GetMapping("/requests")
    public List<ProjectJoinRequest> listRequests(@RequestParam Long managerId) {
        return projectService.listJoinRequestsForManager(managerId);
    }

    @PutMapping("/requests/{requestId}/approve")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void approveRequest(@PathVariable Long requestId) {
        projectService.approveJoinRequest(requestId);
    }

    @PutMapping("/requests/{requestId}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rejectRequest(@PathVariable Long requestId) {
        projectService.rejectJoinRequest(requestId);
    }

    @PostMapping("/{id}/assign/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void assignUserToProject(@PathVariable Long id, @PathVariable Long userId) {
        projectService.assignUserToProject(id, userId);
    }

    @DeleteMapping("/{id}/members/{userId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeUserFromProject(@PathVariable Long id, @PathVariable Long userId) {
        projectService.removeUserFromProject(id, userId);
    }

    @GetMapping("/{id}/members")
    public List<User> getProjectMembers(@PathVariable Long id) {
        return projectService.getProjectMembers(id);
    }
}