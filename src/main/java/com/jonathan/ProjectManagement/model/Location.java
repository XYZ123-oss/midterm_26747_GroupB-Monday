package com.jonathan.ProjectManagement.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.*;
import java.util.HashSet;
import java.util.Set;

@Getter
@Setter
@ToString
@Entity
@Table(name = "locations")
@JsonIgnoreProperties({ "hibernateLazyInitializer", "handler" })
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Location {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String level;

    @Column(unique = true)
    private String code;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_id")
    // @JsonBackReference removed to allow hierarchy traversal in frontend
    @JsonIgnoreProperties({ "children", "hibernateLazyInitializer", "handler" })
    private Location parent;

    @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    @JsonIgnore
    @ToString.Exclude
    private Set<Location> children = new HashSet<>();

    public Location() {
    }

    public Location(String name, String level, Location parent) {
        this.name = name;
        this.level = level;
        this.parent = parent;
    }

    public Location province() {
        Location current = this;
        while (current.getParent() != null)
            current = current.getParent();
        return current;
    }
}
