package com.jonathan.ProjectManagement.controller;

import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.jonathan.ProjectManagement.model.ProjectDetail;
import com.jonathan.ProjectManagement.service.ProjectDetailService;

@RestController
@RequestMapping("/api/project-details")
public class ProjectDetailController {

    private final ProjectDetailService projectDetailService;

    public ProjectDetailController(ProjectDetailService projectDetailService) {
        this.projectDetailService = projectDetailService;
    }

    @GetMapping("/{projectId}")
    public Optional<ProjectDetail> get(@PathVariable Long projectId) {
        return projectDetailService.get(projectId);
    }

    @PostMapping("/{projectId}")             
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectDetail create(@PathVariable Long projectId,
                                @Validated @RequestBody ProjectDetail detail) {
        return projectDetailService.create(projectId, detail);
    }

    @PutMapping("/{projectId}")
    public ProjectDetail update(@PathVariable Long projectId, @Validated @RequestBody ProjectDetail projectDetail) {
        return projectDetailService.update(projectId, projectDetail);
    }

    @DeleteMapping("/{projectId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long projectId) {
        projectDetailService.delete(projectId);
    }
}