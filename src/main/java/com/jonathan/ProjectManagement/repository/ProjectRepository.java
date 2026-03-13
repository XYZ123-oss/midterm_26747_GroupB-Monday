package com.jonathan.ProjectManagement.repository;

import com.jonathan.ProjectManagement.model.Project;
import com.jonathan.ProjectManagement.model.ProjectDto;
import com.jonathan.ProjectManagement.model.ProjectStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

        @EntityGraph(attributePaths = { "company" })
        Optional<Project> findWithCompanyById(Long id);

        @EntityGraph(attributePaths = { "company", "detail" })
        Optional<Project> findWithCompanyAndDetailById(Long id);

        boolean existsByCompanyCompanyIdAndNameIgnoreCase(Long companyId, String name);

        @Query("""
                            select p from Project p
                            join fetch p.company c
                            join fetch c.location l
                        """)
        Page<ProjectDto> findAllProjected(Pageable pageable);

        Page<Project> findByCompanyCompanyId(Long companyId, Pageable pageable);

        @EntityGraph(attributePaths = { "company", "company.location", "manager" })
        Page<Project> findAll(Pageable pageable);

        @EntityGraph(attributePaths = { "company", "company.location", "manager" })
        Page<ProjectDto> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCase(String name,
                        String description,
                        Pageable pageable);

        List<Project> findByProjectStatusAndEndDateBefore(ProjectStatus status, LocalDate date);

        @Modifying
        @Query("update Project p set p.projectStatus = :newStatus where p.id in :ids")
        void bulkUpdateStatus(@Param("ids") List<Long> ids,
                        @Param("newStatus") ProjectStatus newStatus);

        List<Project> findByNameContainingIgnoreCase(String name);

        @EntityGraph(attributePaths = { "company", "company.location", "manager" })
        Page<Project> findByManagerId(Long managerId, Pageable pageable);

        @Query("select p from Project p where p.manager.id = :managerId and (lower(p.name) like lower(concat('%', :search, '%')) or lower(p.description) like lower(concat('%', :search, '%')))")
        Page<Project> searchByManager(@Param("managerId") Long managerId, @Param("search") String search,
                        Pageable pageable);

        @EntityGraph(attributePaths = { "company", "company.location", "manager" })
        Page<Project> findByMembersId(Long userId, Pageable pageable);

        @Query("select p from Project p join p.members m where m.id = :userId and (lower(p.name) like lower(concat('%', :search, '%')) or lower(p.description) like lower(concat('%', :search, '%')))")
        Page<Project> searchByMember(@Param("userId") Long userId, @Param("search") String search, Pageable pageable);

        long countByProjectStatus(ProjectStatus status);

        @EntityGraph(attributePaths = { "members" })
        Optional<Project> findWithMembersById(Long id);

        // Find projects by location IDs (for location details page)
        @EntityGraph(attributePaths = { "company", "company.location", "manager" })
        Page<Project> findByLocation_IdIn(List<Long> locationIds, Pageable pageable);

        // Count projects by location IDs
        long countByLocation_IdIn(List<Long> locationIds);
}