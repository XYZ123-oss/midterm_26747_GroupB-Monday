package com.jonathan.ProjectManagement.service;

import com.jonathan.ProjectManagement.exception.DuplicateResourceException;
import com.jonathan.ProjectManagement.exception.ResourceNotFoundException;
import com.jonathan.ProjectManagement.model.*;
import com.jonathan.ProjectManagement.repository.ProjectRepository;
import com.jonathan.ProjectManagement.repository.TaskRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskService {

    private final TaskRepository taskRepo;
    private final ProjectRepository projectRepo;

    public TaskService(TaskRepository taskRepo, ProjectRepository projectRepo) {
        this.taskRepo = taskRepo;
        this.projectRepo = projectRepo;
    }

    @Transactional(readOnly = true)
    public Page<Task> list(Pageable pageable) {
        return taskRepo.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Task> listByProject(Long projectId, Pageable pageable) {
        if (!projectRepo.existsById(projectId))
            throw new ResourceNotFoundException("Project id=" + projectId);
        return taskRepo.findByProjectId(projectId, pageable);
    }

    @Transactional(readOnly = true)
    public Page<Task> search(String query, Pageable pageable) {
        return taskRepo.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(query, query, pageable);
    }

    @Transactional(readOnly = true)
    public Task get(Long id) {
        return taskRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found id=" + id));
    }

    @Transactional(readOnly = true)
    public Task getWithProject(Long id) {
        return taskRepo.findWithProjectById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found id=" + id));
    }

    @Transactional
    public Task create(Task task) {
        validateBusinessRules(task);
        task.setCreatedAt(LocalDateTime.now());
        task.setUpdatedAt(task.getCreatedAt());
        return taskRepo.save(task);
    }

    @Transactional
    public Task update(Long id, Task patch) {
        Task existing = get(id);

        if (patch.getTitle() != null &&
                !existing.getTitle().equalsIgnoreCase(patch.getTitle())) {
            if (patch.getProject() == null || patch.getProject().getId() == null) {
                throw new IllegalArgumentException("Project id is required");
            }
            checkUniqueTitle(patch.getProject().getId(), patch.getTitle());
            existing.setTitle(patch.getTitle());
        }

        if (patch.getDescription() != null)
            existing.setDescription(patch.getDescription());
        if (patch.getStatus() != null)
            existing.setStatus(patch.getStatus());
        if (patch.getAssignedTo() != null)
            existing.setAssignedTo(patch.getAssignedTo());

        existing.setUpdatedAt(LocalDateTime.now());

        return taskRepo.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!taskRepo.existsById(id))
            throw new ResourceNotFoundException("Task not found id=" + id);
        taskRepo.deleteById(id);
    }

    @Transactional
    public void changeStatus(Long id, Task.Status newStatus) {
        Task t = get(id);
        t.setStatus(newStatus);
        t.setUpdatedAt(LocalDateTime.now());
        taskRepo.save(t);
    }

    @Transactional
    public void bulkDeleteByProject(Long projectId) {
        taskRepo.deleteInProject(projectId);
    }

    @Transactional(readOnly = true)
    public long countByStatus(Long projectId, Task.Status status) {
        return taskRepo.countByProjectIdAndStatus(projectId, status);
    }

    @Transactional(readOnly = true)
    public List<Task> listByUser(Long userId) {
        return taskRepo.findByAssignedToId(userId);
    }

    private void validateBusinessRules(Task t) {
        if (!projectRepo.existsById(t.getProject().getId()))
            throw new ResourceNotFoundException("Project id=" + t.getProject().getId());
        checkUniqueTitle(t.getProject().getId(), t.getTitle());
    }

    private void checkUniqueTitle(Long projectId, String title) {
        if (taskRepo.existsByProjectIdAndTitleIgnoreCase(projectId, title))
            throw new DuplicateResourceException("Task title already exists in this project");
    }
}