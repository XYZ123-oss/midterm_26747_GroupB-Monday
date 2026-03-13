package com.jonathan.ProjectManagement.controller;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.jonathan.ProjectManagement.model.TimeLog;
import com.jonathan.ProjectManagement.model.TimeLogDto;
import com.jonathan.ProjectManagement.service.TimeLogService;

@RestController
@RequestMapping("/api/time-logs")
public class TimeLogController {

    private final TimeLogService timeLogService;

    public TimeLogController(TimeLogService timeLogService) {
        this.timeLogService = timeLogService;
    }

    @GetMapping
    public Page<TimeLogDto> list(@RequestParam(required = false) String search, Pageable pageable) {
        if (search != null && !search.isBlank()) {
            return timeLogService.search(search, pageable).map(TimeLogDto::from);
        }
        return timeLogService.list(pageable).map(TimeLogDto::from);
    }

    @GetMapping(params = "userId")
    public Page<TimeLogDto> listByUser(@RequestParam Long userId, Pageable pageable) {
        return timeLogService.listByUser(userId, pageable).map(TimeLogDto::from);
    }

    @GetMapping(params = "taskId")
    public Page<TimeLogDto> listByTask(@RequestParam Long taskId, Pageable pageable) {
        return timeLogService.listByTask(taskId, pageable).map(TimeLogDto::from);
    }

    @GetMapping("/{id}")
    public TimeLogDto get(@PathVariable Long id) {
        return TimeLogDto.from(timeLogService.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TimeLog create(@Validated @RequestBody TimeLog timeLog) {
        return timeLogService.create(timeLog);
    }

    @PutMapping("/{id}")
    public TimeLogDto update(@PathVariable Long id, @Validated @RequestBody TimeLog timeLog) {
        return TimeLogDto.from(timeLogService.update(id, timeLog));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        timeLogService.delete(id);
    }

    @GetMapping("/total/{taskId}")
    public Integer totalMinutesOnTask(@PathVariable Long taskId) {
        return timeLogService.totalMinutesOnTask(taskId);
    }

    @DeleteMapping("/bulk/task/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void bulkDeleteByTask(@PathVariable Long taskId) {
        timeLogService.bulkDeleteByTask(taskId);
    }

    @PutMapping("/{id}/approve")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void approve(@PathVariable Long id) {
        timeLogService.approveTimeLog(id);
    }

    @PutMapping("/{id}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reject(@PathVariable Long id, @RequestParam String reason) {
        timeLogService.rejectTimeLog(id, reason);
    }
}