package com.jonathan.ProjectManagement.model;

import java.time.LocalDateTime;

public record TimeLogDto(
        Long id,
        Integer minutes,
        String description,
        LocalDateTime loggedAt,
        Long taskId,
        Long userId,
        String userName,
        TimeLog.Status status,
        String rejectionReason) {

    public static TimeLogDto from(TimeLog e) {
        return new TimeLogDto(
                e.getId(),
                e.getMinutes(),
                e.getDescription(),
                e.getLoggedAt(),
                e.getTask().getId(),
                e.getUser().getId(),
                e.getUser().getFirstName() + " " + e.getUser().getLastName(),
                e.getStatus(),
                e.getRejectionReason());
    }
}