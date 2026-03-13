package com.jonathan.ProjectManagement.util;


import com.jonathan.ProjectManagement.model.Location;
import com.jonathan.ProjectManagement.repository.LocationRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Component
public class RwandaLocationLoader implements CommandLineRunner {

    private final LocationRepository locationRepo;
    private final ObjectMapper mapper;


    public RwandaLocationLoader(LocationRepository locationRepo, ObjectMapper mapper) {
        this.locationRepo = locationRepo;
        this.mapper = mapper;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (locationRepo.count() != 0) return;

        Map<String, Object> root = mapper.readValue(
                new ClassPathResource("rwanda_locations.json").getInputStream(),
                new TypeReference<Map<String, Object>>() {});

        List<Map<String, Object>> provinces = (List<Map<String, Object>>) root.get("provinces");
        for (Map<String, Object> p : provinces) {
            Location province = save(null, (String) p.get("name"), "PROVINCE");
            walkChildren(province, p, "districts", "DISTRICT");
        }
    }

    private void walkChildren(Location parent, Map<String, Object> node, String childKey, String level) {
        List<Map<String, Object>> children = (List<Map<String, Object>>) node.get(childKey);
        if (children == null) return;

        for (Map<String, Object> child : children) {
            Location saved = save(parent, (String) child.get("name"), level);
            switch (level) {
                case "DISTRICT" -> walkChildren(saved, child, "sectors", "SECTOR");
                case "SECTOR"   -> walkChildren(saved, child, "cells", "CELL");
                case "CELL"     -> walkChildren(saved, child, "villages", "VILLAGE");
                default         -> { /* leaf */ }
            }
        }
    }

    private Location save(Location parent, String name, String level) {
        Location loc = new Location();
        loc.setName(name);
        loc.setLevel(level);
        loc.setParent(parent);
        loc.setCode((parent == null ? level.charAt(0) : parent.getCode()) + "-" + name.replace(' ', '_'));
        return locationRepo.save(loc);
    }
}