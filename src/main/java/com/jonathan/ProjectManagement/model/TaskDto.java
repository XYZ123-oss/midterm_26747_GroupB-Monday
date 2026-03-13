package com.jonathan.ProjectManagement.model;

public record TaskDto(
        Long id,
        String title,
        String description,
        Task.Status status,
        Long projectId,
        String projectName,
        Long assignedToId,
        String assignedToName,
        String dueDate) {

    public static TaskDto from(Task e) {
        return new TaskDto(
                e.getId(),
                e.getTitle(),
                e.getDescription(),
                e.getStatus(),
                e.getProject() != null ? e.getProject().getId() : null,
                e.getProject() != null ? e.getProject().getName() : null,
                e.getAssignedTo() != null ? e.getAssignedTo().getId() : null,
                e.getAssignedTo() != null ? e.getAssignedTo().getFirstName() + " " + e.getAssignedTo().getLastName()
                        : null,
                e.getDueDate() != null ? e.getDueDate().toString() : null);
    }
}