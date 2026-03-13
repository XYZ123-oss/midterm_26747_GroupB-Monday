package com.jonathan.ProjectManagement.repository;

import com.jonathan.ProjectManagement.model.Company;
import com.jonathan.ProjectManagement.model.CompanyDto;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {

    Optional<Company> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    @EntityGraph(attributePaths = "location")
    Optional<Company> findWithLocationByCompanyId(Long companyId);

    @EntityGraph(attributePaths = "location")
    Page<Company> findAll(Pageable pageable);

    @EntityGraph(attributePaths = "location")
    Page<Company> findByIndustryContainingIgnoreCase(String industry, Pageable pageable);

    @EntityGraph(attributePaths = "location")
    Page<CompanyDto> findByNameContainingIgnoreCaseOrIndustryContainingIgnoreCase(String name, String industry,
            Pageable pageable);

    @Modifying
    @Query("update Company c set c.updatedAt = current_timestamp where c.companyId in :ids")
    void touch(@Param("ids") List<Long> ids);

    @Query("""
                select c from Company c join fetch c.location
            """)
    Page<CompanyDto> findAllProjected(Pageable pageable);

    // Find companies by location IDs (for location details page)
    @EntityGraph(attributePaths = "location")
    Page<Company> findByLocation_IdIn(List<Long> locationIds, Pageable pageable);

    // Count companies by location IDs
    long countByLocation_IdIn(List<Long> locationIds);
}