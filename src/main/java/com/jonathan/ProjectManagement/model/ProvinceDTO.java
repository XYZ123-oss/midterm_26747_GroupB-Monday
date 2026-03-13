package com.jonathan.ProjectManagement.model;

public class ProvinceDTO {
    private Long id;
    private String name;
    private String level;
    private String code;

    public ProvinceDTO(Location location) {
        this.id = location.getId();
        this.name = location.getName();
        this.level = location.getLevel();
        this.code = location.getCode();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getLevel() { return level; }
    public void setLevel(String level) { this.level = level; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
}