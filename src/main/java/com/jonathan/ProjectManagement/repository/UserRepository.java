package com.jonathan.ProjectManagement.repository;

import com.jonathan.ProjectManagement.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

  Optional<User> findByEmail(String email);

  boolean existsByEmail(String email);

  Optional<User> findByResetToken(String resetToken);

  Optional<User> findByFirstNameIgnoreCaseAndLastNameIgnoreCase(String fn, String ln);

  List<User> findByRole(User.Role role);

  @Query(value = """
      SELECT u.*
      FROM users u
      JOIN locations v ON v.id = u.location_id
      JOIN locations c ON c.id = v.parent_id
      JOIN locations s ON s.id = c.parent_id
      JOIN locations d ON d.id = s.parent_id
      JOIN locations p ON p.id = d.parent_id
      WHERE p.level = 'PROVINCE'
        AND (p.code = :code OR p.name = :code)
      """, countQuery = """
      SELECT count(u.id)
      FROM users u
      JOIN locations v ON v.id = u.location_id
      JOIN locations c ON c.id = v.parent_id
      JOIN locations s ON s.id = c.parent_id
      JOIN locations d ON d.id = s.parent_id
      JOIN locations p ON p.id = d.parent_id
      WHERE p.level = 'PROVINCE'
        AND (p.code = :code OR p.name = :code)
      """, nativeQuery = true)
  Page<User> findByProvinceCode(@Param("code") String code, Pageable pageable);

  @Query(value = """
      SELECT u.*
      FROM users u
      JOIN locations v ON v.id = u.location_id
      JOIN locations c ON c.id = v.parent_id
      JOIN locations s ON s.id = c.parent_id
      JOIN locations d ON d.id = s.parent_id
      JOIN locations p ON p.id = d.parent_id
      WHERE p.level = 'PROVINCE'
        AND upper(p.name) = upper(:name)
      """, countQuery = """
      SELECT count(u.id)
      FROM users u
      JOIN locations v ON v.id = u.location_id
      JOIN locations c ON c.id = v.parent_id
      JOIN locations s ON s.id = c.parent_id
      JOIN locations d ON d.id = s.parent_id
      JOIN locations p ON p.id = d.parent_id
      WHERE p.level = 'PROVINCE'
        AND upper(p.name) = upper(:name)
      """, nativeQuery = true)
  Page<User> findByProvinceName(@Param("name") String provinceName, Pageable pageable);

  List<User> findByLocationId(Long locationId);

  List<User> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String fn,
      String ln, String email);

  Page<User> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(String fn,
      String ln, String email, Pageable pageable);

  // Find users by location IDs (for location details page)
  Page<User> findByLocationIdIn(List<Long> locationIds, Pageable pageable);

  // Count users by location IDs
  long countByLocationIdIn(List<Long> locationIds);
}