package com.jonathan.ProjectManagement.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.jonathan.ProjectManagement.model.Task;
import com.jonathan.ProjectManagement.model.Task.Status;
import com.jonathan.ProjectManagement.model.TaskDto;
import com.jonathan.ProjectManagement.service.TaskService;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public Page<TaskDto> list(@RequestParam(required = false) String search, Pageable pageable) {
        if (search != null && !search.isBlank()) {
            return taskService.search(search, pageable).map(TaskDto::from);
        }
        return taskService.list(pageable).map(TaskDto::from);
    }

    @GetMapping(params = "projectId")
    public Page<Task> listByProject(@RequestParam Long projectId, Pageable pageable) {
        return taskService.listByProject(projectId, pageable);
    }

    @GetMapping("/{id}")
    public TaskDto get(@PathVariable Long id) {
        return TaskDto.from(taskService.get(id));
    }

    @GetMapping("/{id}/project")
    public Task getWithProject(@PathVariable Long id) {
        return taskService.getWithProject(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task create(@Validated @RequestBody Task task) {
        return taskService.create(task);
    }

    @PutMapping("/{id}")
    public Task update(@PathVariable Long id, @Validated @RequestBody Task task) {
        return taskService.update(id, task);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        taskService.delete(id);
    }

    @PatchMapping("/{id}/status")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changeStatus(@PathVariable Long id, @RequestParam Status status) {
        taskService.changeStatus(id, status);
    }

    @GetMapping("/count/{projectId}")
    public long countByStatus(@PathVariable Long projectId, @RequestParam Status status) {
        return taskService.countByStatus(projectId, status);
    }

    @DeleteMapping("/bulk/project/{projectId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void bulkDeleteByProject(@PathVariable Long projectId) {
        taskService.bulkDeleteByProject(projectId);
    }

    @GetMapping("/my-tasks")
    public List<Task> myTasks(@RequestParam Long userId) {
        return taskService.listByUser(userId);
    }
}