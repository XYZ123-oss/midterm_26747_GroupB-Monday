package com.jonathan.ProjectManagement.service;

import com.jonathan.ProjectManagement.exception.DuplicateResourceException;
import com.jonathan.ProjectManagement.exception.ResourceNotFoundException;
import com.jonathan.ProjectManagement.model.TimeLog;
import com.jonathan.ProjectManagement.repository.TaskRepository;
import com.jonathan.ProjectManagement.repository.TimeLogRepository;
import com.jonathan.ProjectManagement.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Service
public class TimeLogService {

    private final TimeLogRepository timeLogRepo;
    private final TaskRepository taskRepo;
    private final UserRepository userRepo;

    public TimeLogService(TimeLogRepository timeLogRepo, TaskRepository taskRepo, UserRepository userRepo) {
        this.timeLogRepo = timeLogRepo;
        this.taskRepo = taskRepo;
        this.userRepo = userRepo;
    }

    @Transactional(readOnly = true)
    public Page<TimeLog> list(Pageable pageable) {
        return timeLogRepo.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Page<TimeLog> search(String query, Pageable pageable) {
        return timeLogRepo.search(query, pageable);
    }

    @Transactional(readOnly = true)
    public Page<TimeLog> listByUser(Long userId, Pageable pageable) {
        if (!userRepo.existsById(userId))
            throw new ResourceNotFoundException("User id=" + userId);
        return timeLogRepo.findByUserId(userId, pageable);
    }

    @Transactional(readOnly = true)
    public Page<TimeLog> listByTask(Long taskId, Pageable pageable) {
        if (!taskRepo.existsById(taskId))
            throw new ResourceNotFoundException("Task id=" + taskId);
        return timeLogRepo.findByTaskId(taskId, pageable);
    }

    @Transactional(readOnly = true)
    public TimeLog get(Long id) {
        return timeLogRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("TimeLog not found id=" + id));
    }

    @Transactional
    public TimeLog create(TimeLog timeLog) {
        validateBusinessRules(timeLog);
        timeLog.setStatus(TimeLog.Status.PENDING);
        return timeLogRepo.save(timeLog);
    }

    @Transactional
    public TimeLog update(Long id, TimeLog patch) {
        TimeLog existing = get(id);

        if (patch.getMinutes() != null) {
            existing.setMinutes(patch.getMinutes());
        }
        if (patch.getDescription() != null) {
            existing.setDescription(patch.getDescription());
        }
        if (patch.getLoggedAt() != null) {
            existing.setLoggedAt(patch.getLoggedAt());
        } else {
            existing.setLoggedAt(LocalDateTime.now());
        }

        return timeLogRepo.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        if (!timeLogRepo.existsById(id))
            throw new ResourceNotFoundException("TimeLog not found id=" + id);
        timeLogRepo.deleteById(id);
    }

    @Transactional(readOnly = true)
    public Integer totalMinutesOnTask(Long taskId) {
        if (!taskRepo.existsById(taskId))
            throw new ResourceNotFoundException("Task id=" + taskId);
        return timeLogRepo.sumMinutesByTask(taskId);
    }

    @Transactional
    public void bulkDeleteByTask(Long taskId) {
        if (!taskRepo.existsById(taskId))
            throw new ResourceNotFoundException("Task id=" + taskId);
        timeLogRepo.deleteInTask(taskId);
    }

    @Transactional
    public void approveTimeLog(Long id) {
        TimeLog log = get(id);
        log.setStatus(TimeLog.Status.APPROVED);
        timeLogRepo.save(log);
    }

    @Transactional
    public void rejectTimeLog(Long id, String reason) {
        TimeLog log = get(id);
        log.setStatus(TimeLog.Status.REJECTED);
        log.setRejectionReason(reason);
        timeLogRepo.save(log);
    }

    private void validateBusinessRules(TimeLog tl) {
        if (!taskRepo.existsById(tl.getTask().getId()))
            throw new ResourceNotFoundException("Task id=" + tl.getTask().getId());
        if (!userRepo.existsById(tl.getUser().getId()))
            throw new ResourceNotFoundException("User id=" + tl.getUser().getId());
        boolean alreadyLogged = timeLogRepo
                .findByUserAndTaskAndDay(tl.getUser(), tl.getTask(), LocalDate.now())
                .filter(log -> !log.getId().equals(tl.getId()))
                .isPresent();
        if (alreadyLogged)
            throw new DuplicateResourceException("User already logged time on this task today");
        if (tl.getMinutes() <= 0)
            throw new IllegalArgumentException("Logged minutes must be > 0");
    }
}