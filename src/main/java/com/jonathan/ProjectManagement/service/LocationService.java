package com.jonathan.ProjectManagement.service;

import com.jonathan.ProjectManagement.exception.ResourceNotFoundException;
import com.jonathan.ProjectManagement.model.Location;
import com.jonathan.ProjectManagement.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;

@Service
public class LocationService {

    private final LocationRepository locationRepo;
    private final UserRepository userRepo;
    private final CompanyRepository companyRepo;
    private final ProjectRepository projectRepo;
    private final TaskRepository taskRepo;

    public LocationService(LocationRepository locationRepo,
            UserRepository userRepo,
            CompanyRepository companyRepo,
            ProjectRepository projectRepo,
            TaskRepository taskRepo) {
        this.locationRepo = locationRepo;
        this.userRepo = userRepo;
        this.companyRepo = companyRepo;
        this.projectRepo = projectRepo;
        this.taskRepo = taskRepo;
    }

    @Transactional(readOnly = true)
    public List<Location> list() {
        return locationRepo.findAll();
    }

    @Transactional(readOnly = true)
    public List<Location> allProvinces() {
        return locationRepo.findByParentIsNullOrderByName();
    }

    @Transactional(readOnly = true)
    public List<Location> childrenOf(Long parentId) {
        return locationRepo.findByParentIdOrderByName(parentId);
    }

    @Transactional(readOnly = true)
    public Location get(Long id) {
        return locationRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location not found id=" + id));
    }

    @Transactional(readOnly = true)
    public Location getWithParent(Long id) {
        return locationRepo.findWithParentById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location not found id=" + id));
    }

    @Transactional(readOnly = true)
    public Location findByCode(String code) {
        return locationRepo.findByCode(code)
                .orElseThrow(() -> new ResourceNotFoundException("Location code not found: " + code));
    }

    @Transactional(readOnly = true)
    public boolean codeExists(String code) {
        return locationRepo.existsByCode(code);
    }

    @Transactional(readOnly = true)
    public Location province(Long locationId) {
        return get(locationId).province();
    }

    @Transactional(readOnly = true)
    public Location getWithFullHierarchy(Long id) {
        return locationRepo.findWithFullHierarchy(id)
                .orElseThrow(() -> new ResourceNotFoundException("Location not found id=" + id));
    }

    @Transactional(readOnly = true)
    public List<Location> searchByName(String query) {
        // Use enhanced search that includes hierarchy and searches both name and code
        // This will match "Kigali" to "Umujyi wa Kigali"
        return locationRepo.searchWithHierarchy(query);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getLocationDetails(Long id, String type,
            org.springframework.data.domain.Pageable pageable) {
        Location location = get(id);
        Map<String, Object> response = new HashMap<>();
        response.put("location", location);

        // Get all descendant location IDs (including the current location)
        List<Long> locationIds = getDescendantLocationIds(id);

        if (type == null || type.equals("all")) {
            // Return summary counts
            Map<String, Long> counts = new HashMap<>();
            counts.put("users", userRepo.countByLocationIdIn(locationIds));
            counts.put("companies", companyRepo.countByLocation_IdIn(locationIds));
            counts.put("projects", projectRepo.countByLocation_IdIn(locationIds));
            counts.put("tasks", taskRepo.countByProjectLocationIdIn(locationIds));
            response.put("counts", counts);
        } else {
            // Return paginated data based on type
            switch (type.toLowerCase()) {
                case "users":
                    org.springframework.data.domain.Page<com.jonathan.ProjectManagement.model.User> users = userRepo
                            .findByLocationIdIn(locationIds, pageable);
                    response.put("data", users);
                    break;
                case "companies":
                    org.springframework.data.domain.Page<com.jonathan.ProjectManagement.model.Company> companies = companyRepo
                            .findByLocation_IdIn(locationIds, pageable);
                    response.put("data", companies);
                    break;
                case "projects":
                    org.springframework.data.domain.Page<com.jonathan.ProjectManagement.model.Project> projects = projectRepo
                            .findByLocation_IdIn(locationIds, pageable);
                    response.put("data", projects);
                    break;
                case "tasks":
                    org.springframework.data.domain.Page<com.jonathan.ProjectManagement.model.Task> tasks = taskRepo
                            .findByProjectLocationIdIn(locationIds, pageable);
                    response.put("data", tasks.map(com.jonathan.ProjectManagement.model.TaskDto::from));
                    break;
                default:
                    throw new IllegalArgumentException("Invalid type: " + type);
            }
        }

        return response;
    }

    private List<Long> getDescendantLocationIds(Long locationId) {
        List<Long> ids = new ArrayList<>();
        ids.add(locationId);

        // Get all children recursively
        List<Location> children = locationRepo.findByParentId(locationId);
        for (Location child : children) {
            ids.addAll(getDescendantLocationIds(child.getId()));
        }

        return ids;
    }
}