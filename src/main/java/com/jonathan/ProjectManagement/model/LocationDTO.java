package com.jonathan.ProjectManagement.model;



import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class LocationDTO {
    private Long id;
    private String name;
    private String level;
    private String code;
    private LocationDTO parent;

    public LocationDTO(com.jonathan.ProjectManagement.model.Location location) {
        this.id = location.getId();
        this.name = location.getName();
        this.level = location.getLevel();
        this.code = location.getCode();
        if (location.getParent() != null) {
            this.parent = new LocationDTO(location.getParent());
        }
    }



    public Long getId() {
        return this.id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return this.name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getLevel() {
        return this.level;
    }

    public void setLevel(String level) {
        this.level = level;
    }

    public String getCode() {
        return this.code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public LocationDTO getParent() {
        return this.parent;
    }

    public void setParent(LocationDTO parent) {
        this.parent = parent;
    }

}