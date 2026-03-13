package com.jonathan.ProjectManagement.repository;

import com.jonathan.ProjectManagement.model.Task;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {

    @EntityGraph(attributePaths = "project")
    Optional<Task> findWithProjectById(Long id);

    boolean existsByProjectIdAndTitleIgnoreCase(Long projectId, String title);

    Page<Task> findByProjectId(Long projectId, Pageable pageable);

    @EntityGraph(attributePaths = { "project", "assignedTo" })
    Page<Task> findAll(Pageable pageable);

    long countByProjectIdAndStatus(Long projectId, Task.Status status);

    @Modifying
    @Query("delete from Task t where t.project.id = :projectId")
    void deleteInProject(@Param("projectId") Long projectId);

    List<Task> findByTitleContainingIgnoreCase(String title);

    Page<Task> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String title, String description,
            Pageable pageable);

    @EntityGraph(attributePaths = { "project", "assignedTo" })
    List<Task> findByAssignedToId(Long userId);

    long countByStatus(Task.Status status);

    // Find tasks by project location IDs (for location details page)
    @EntityGraph(attributePaths = { "project", "assignedTo" })
    @Query("select t from Task t where t.project.location.id in :locationIds")
    Page<Task> findByProjectLocationIdIn(@Param("locationIds") List<Long> locationIds, Pageable pageable);

    // Count tasks by project location IDs
    @Query("select count(t) from Task t where t.project.location.id in :locationIds")
    long countByProjectLocationIdIn(@Param("locationIds") List<Long> locationIds);
}