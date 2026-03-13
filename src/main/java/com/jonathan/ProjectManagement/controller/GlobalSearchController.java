package com.jonathan.ProjectManagement.controller;

import com.jonathan.ProjectManagement.model.TaskDto;
import com.jonathan.ProjectManagement.service.ProjectService;
import com.jonathan.ProjectManagement.service.TaskService;
import com.jonathan.ProjectManagement.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class GlobalSearchController {

    private final ProjectService projectService;
    private final TaskService taskService;
    private final UserService userService;

    @GetMapping
    public ResponseEntity<?> search(@RequestParam String query,
            @RequestParam(defaultValue = "all") String type,
            Pageable pageable) {
        if ("project".equalsIgnoreCase(type)) {
            return ResponseEntity.ok(projectService.search(query, pageable));
        } else if ("task".equalsIgnoreCase(type)) {
            return ResponseEntity.ok(taskService.search(query, pageable).map(TaskDto::from));
        } else if ("user".equalsIgnoreCase(type)) {
            return ResponseEntity.ok(userService.search(query, pageable));
        } else {
            // "all" - return summary
            Map<String, Object> result = new HashMap<>();
            result.put("projects", projectService.search(query, PageRequest.of(0, 5)).getContent());
            result.put("tasks", taskService.search(query, PageRequest.of(0, 5)).map(TaskDto::from).getContent());
            result.put("users", userService.search(query, PageRequest.of(0, 5)).getContent());
            return ResponseEntity.ok(result);
        }
    }
}
