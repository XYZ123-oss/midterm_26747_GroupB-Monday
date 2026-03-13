package com.jonathan.ProjectManagement.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "project_details")
@Getter
@Setter
@AllArgsConstructor
@Builder
public class ProjectDetail {

    @Id
    @Column(name = "project_id")
    private Long projectId;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id")
    @JsonBackReference
    private Project project;

    private String budget;
    private String riskLevel;
    private String notes;


    public static ProjectDetail of(Project p, String budget, String risk, String notes) {
        ProjectDetail d = new ProjectDetail();
        d.setProject(p);
        d.setBudget(budget);
        d.setRiskLevel(risk);
        d.setNotes(notes);
        return d;
    }

    public ProjectDetail() {
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public Project getProject() {
        return project;
    }

    public void setProject(Project project) {
        this.project = project;
    }

    public String getBudget() {
        return budget;
    }

    public void setBudget(String budget) {
        this.budget = budget;
    }

    public String getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(String riskLevel) {
        this.riskLevel = riskLevel;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}