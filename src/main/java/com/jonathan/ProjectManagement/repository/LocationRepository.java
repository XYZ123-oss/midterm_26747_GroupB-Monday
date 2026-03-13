package com.jonathan.ProjectManagement.repository;

import com.jonathan.ProjectManagement.model.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface LocationRepository extends JpaRepository<Location, Long> {

    List<Location> findByParentIsNullOrderByName();

    List<Location> findByParentIdOrderByName(Long parentId);

    Optional<Location> findByCode(String code);

    boolean existsByCode(String code);

    @Query("select l from Location l join fetch l.parent where l.id = :id")
    Optional<Location> findWithParentById(@Param("id") Long id);

    // Efficient query to fetch full hierarchy (Village → Cell → Sector → District →
    // Province) in ONE query
    @Query("SELECT l FROM Location l " +
            "LEFT JOIN FETCH l.parent p " +
            "LEFT JOIN FETCH p.parent pp " +
            "LEFT JOIN FETCH pp.parent ppp " +
            "LEFT JOIN FETCH ppp.parent pppp " +
            "WHERE l.id = :id")
    Optional<Location> findWithFullHierarchy(@Param("id") Long id);

    // Find locations by level
    List<Location> findByLevelOrderByName(String level);

    // Search locations by name (simple)
    List<Location> findByNameContainingIgnoreCase(String name);

    // Enhanced search with full hierarchy - searches by name or code
    @Query("SELECT l FROM Location l " +
            "LEFT JOIN FETCH l.parent p " +
            "LEFT JOIN FETCH p.parent pp " +
            "LEFT JOIN FETCH pp.parent ppp " +
            "LEFT JOIN FETCH ppp.parent pppp " +
            "WHERE LOWER(l.name) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "OR LOWER(l.code) LIKE LOWER(CONCAT('%', :query, '%')) " +
            "ORDER BY l.name")
    List<Location> searchWithHierarchy(@Param("query") String query);

    // Find by parent ID (for recursive search)
    List<Location> findByParentId(Long parentId);
}
