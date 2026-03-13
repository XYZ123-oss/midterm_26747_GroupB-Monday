package com.jonathan.ProjectManagement.controller;

import com.jonathan.ProjectManagement.model.Location;
import com.jonathan.ProjectManagement.service.LocationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/locations")
public class LocationController {

    private final LocationService locationService;

    public LocationController(LocationService locationService) {
        this.locationService = locationService;
    }

    @GetMapping
    public List<Location> list() {
        return locationService.list();
    }

    @GetMapping("/provinces")
    public List<Location> allProvinces() {
        return locationService.allProvinces();
    }

    @GetMapping("/search")
    public List<Location> searchLocations(@RequestParam String query) {
        return locationService.searchByName(query);
    }

    @GetMapping("/code/exists")
    public boolean codeExists(@RequestParam String code) {
        return locationService.codeExists(code);
    }

    @GetMapping(params = "code")
    public Location byCode(@RequestParam String code) {
        return locationService.findByCode(code);
    }

    @GetMapping("/{parentId}/children")
    public List<Location> children(@PathVariable Long parentId) {
        return locationService.childrenOf(parentId);
    }

    @GetMapping("/{id}/hierarchy")
    public Location getWithFullHierarchy(@PathVariable Long id) {
        return locationService.getWithFullHierarchy(id);
    }

    @GetMapping("/{id}/parent")
    public Location getWithParent(@PathVariable Long id) {
        return locationService.getWithParent(id);
    }

    @GetMapping("/{id}/details")
    public java.util.Map<String, Object> getLocationDetails(
            @PathVariable Long id,
            @RequestParam(required = false) String type,
            org.springframework.data.domain.Pageable pageable) {
        return locationService.getLocationDetails(id, type, pageable);
    }

    @GetMapping("/province/{id}")
    public Location province(@PathVariable Long id) {
        return locationService.province(id);
    }

    @GetMapping("/{id}")
    public Location get(@PathVariable Long id) {
        return locationService.get(id);
    }
}