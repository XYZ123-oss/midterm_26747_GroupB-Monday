package com.jonathan.ProjectManagement.repository;

import com.jonathan.ProjectManagement.model.Task;
import com.jonathan.ProjectManagement.model.TimeLog;
import com.jonathan.ProjectManagement.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface TimeLogRepository extends JpaRepository<TimeLog, Long> {

    @EntityGraph(attributePaths = { "user", "task" })
    Page<TimeLog> findAll(Pageable pageable);

    @EntityGraph(attributePaths = { "user", "task" })
    @Query("select t from TimeLog t where lower(t.description) like lower(concat('%', :query, '%')) or lower(t.task.title) like lower(concat('%', :query, '%')) or lower(t.user.firstName) like lower(concat('%', :query, '%')) or lower(t.user.lastName) like lower(concat('%', :query, '%'))")
    Page<TimeLog> search(@Param("query") String query, Pageable pageable);

    @EntityGraph(attributePaths = { "user", "task" })
    Page<TimeLog> findByUserId(Long userId, Pageable pageable);

    @EntityGraph(attributePaths = { "user", "task" })
    Page<TimeLog> findByTaskId(Long taskId, Pageable pageable);

    @EntityGraph(attributePaths = { "user", "task" })
    Optional<TimeLog> findById(Long id);

    @Query("select t from TimeLog t where t.user = :user and t.task = :task and date(t.loggedAt) = :day")
    Optional<TimeLog> findByUserAndTaskAndDay(@Param("user") User user,
            @Param("task") Task task,
            @Param("day") LocalDate day);

    @Query("select coalesce(sum(t.minutes),0) from TimeLog t where t.task.id = :taskId")
    Integer sumMinutesByTask(@Param("taskId") Long taskId);

    @Modifying
    @Query("delete from TimeLog t where t.task.id = :taskId")
    void deleteInTask(@Param("taskId") Long taskId);

    long countByStatus(TimeLog.Status status);

    @Query("select coalesce(sum(t.minutes), 0) from TimeLog t")
    long sumTotalMinutes();
}