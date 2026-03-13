package com.jonathan.ProjectManagement.service;

import com.jonathan.ProjectManagement.exception.DuplicateResourceException;
import com.jonathan.ProjectManagement.exception.ResourceNotFoundException;
import com.jonathan.ProjectManagement.model.Location;
import com.jonathan.ProjectManagement.model.LocationDTO;
import com.jonathan.ProjectManagement.model.User;
import com.jonathan.ProjectManagement.repository.LocationRepository;
import com.jonathan.ProjectManagement.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepo;
    private final LocationRepository locationRepo;

    public UserService(UserRepository userRepo, LocationRepository locationRepo) {
        this.userRepo = userRepo;
        this.locationRepo = locationRepo;
    }

    private static final String SALT = "fxAB12CD34efGH56IJ78kl";

    private String encode(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest((SALT + raw).getBytes(StandardCharsets.UTF_8));
            return SALT + ":" + bytesToHex(hash);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    private boolean matches(String raw, String stored) {
        String[] parts = stored.split(":");
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            String computed = bytesToHex(md.digest((parts[0] + raw).getBytes(StandardCharsets.UTF_8)));
            return computed.equals(parts[1]);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    private String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes)
            sb.append(String.format("%02x", b));
        return sb.toString();
    }

    @Transactional(readOnly = true)
    public Page<User> list(Pageable pageable) {
        return userRepo.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Page<User> search(String query, Pageable pageable) {
        return userRepo.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                query, query, query, pageable);
    }

    @Transactional(readOnly = true)
    public User get(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found id=" + id));
    }

    @Transactional(readOnly = true)
    public User getByEmail(String email) {
        return userRepo.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User email=" + email));
    }

    @Transactional
    public User create(User user) {
        validateBeforeCreate(user);
        user.setPassword(encode(user.getPassword()));
        return userRepo.save(user);
    }

    @Transactional
    public User update(Long id, User patch) {
        User existing = get(id);

        if (patch.getEmail() != null &&
                !existing.getEmail().equalsIgnoreCase(patch.getEmail()) &&
                userRepo.existsByEmail(patch.getEmail())) {
            throw new DuplicateResourceException("Email already taken: " + patch.getEmail());
        }

        if (patch.getEmail() != null)
            existing.setEmail(patch.getEmail());
        if (patch.getFirstName() != null)
            existing.setFirstName(patch.getFirstName());
        if (patch.getLastName() != null)
            existing.setLastName(patch.getLastName());
        if (patch.getLocation() != null)
            existing.setLocation(patch.getLocation());
        if (patch.getRole() != null)
            existing.setRole(patch.getRole());
        if (patch.getTwoFactorEnabled() != null)
            existing.setTwoFactorEnabled(patch.getTwoFactorEnabled());
        if (patch.getPassword() != null && !patch.getPassword().isBlank())
            existing.setPassword(encode(patch.getPassword()));

        return existing;
    }

    @Transactional
    public void delete(Long id) {
        if (!userRepo.existsById(id))
            throw new ResourceNotFoundException("User not found id=" + id);
        userRepo.deleteById(id);
    }

    @Transactional(readOnly = true)
    public Page<User> findByProvinceCode(String code, Pageable pageable) {
        if (!locationRepo.existsByCode(code))
            throw new ResourceNotFoundException("Province code not found: " + code);
        return userRepo.findByProvinceCode(code, pageable);
    }

    @Transactional(readOnly = true)
    public Page<User> findByProvinceName(String name, Pageable pageable) {
        return userRepo.findByProvinceName(name, pageable);
    }

    @Transactional(readOnly = true)
    public LocationDTO getUserProvince(Long userId) {
        Location province = get(userId).getLocation().province();
        return new LocationDTO(province);
    }

    @Transactional(readOnly = true)
    public List<User> findAdmins() {
        return userRepo.findByRole(User.Role.ADMIN);
    }

    @Transactional(readOnly = true)
    public List<User> findByLocation(Long locationId) {
        if (!locationRepo.existsById(locationId))
            throw new ResourceNotFoundException("Location id=" + locationId);
        return userRepo.findByLocationId(locationId);
    }

    public boolean authenticate(String email, String rawPassword) {
        return userRepo.findByEmail(email)
                .map(u -> matches(rawPassword, u.getPassword()))
                .orElse(false);
    }

    @Transactional(readOnly = true)
    public Optional<User> findByFullName(String firstName, String lastName) {
        return userRepo.findByFirstNameIgnoreCaseAndLastNameIgnoreCase(firstName, lastName);
    }

    private void validateBeforeCreate(User u) {
        if (userRepo.existsByEmail(u.getEmail()))
            throw new DuplicateResourceException("Email already taken: " + u.getEmail());
        if (!locationRepo.existsById(u.getLocation().getId()))
            throw new ResourceNotFoundException("Location id=" + u.getLocation().getId());
    }
}