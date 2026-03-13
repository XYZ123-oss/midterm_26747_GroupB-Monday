package com.jonathan.ProjectManagement.controller;

import com.jonathan.ProjectManagement.model.LocationDTO;
import com.jonathan.ProjectManagement.model.User;
import com.jonathan.ProjectManagement.service.UserService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public Page<User> list(@RequestParam(required = false) String search, Pageable pageable) {
        if (search != null && !search.isBlank()) {
            return userService.search(search, pageable);
        }
        return userService.list(pageable);
    }

    @GetMapping("/{id}")
    public User get(@PathVariable Long id) {
        return userService.get(id);
    }

    @GetMapping(params = "email")
    public User getByEmail(@RequestParam String email) {
        return userService.getByEmail(email);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public User create(@Validated @RequestBody User user) {
        return userService.create(user);
    }

    @PutMapping("/{id}")
    public User update(@PathVariable Long id, @Validated @RequestBody User user) {
        return userService.update(id, user);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        userService.delete(id);
    }

    @GetMapping(params = "provinceCode")
    public Page<User> byProvinceCode(@RequestParam String provinceCode, Pageable pageable) {
        return userService.findByProvinceCode(provinceCode, pageable);
    }

    @GetMapping(params = "provinceName")
    public Page<User> byProvinceName(@RequestParam String provinceName, Pageable pageable) {
        return userService.findByProvinceName(provinceName, pageable);
    }

    @GetMapping("/{id}/province")
    public LocationDTO getUserProvince(@PathVariable Long id) {
        return userService.getUserProvince(id);
    }

    @GetMapping("/admins")
    public List<User> admins() {
        return userService.findAdmins();
    }

    @GetMapping(params = { "firstName", "lastName" })
    public Optional<User> byFullName(@RequestParam String firstName, @RequestParam String lastName) {
        return userService.findByFullName(firstName, lastName);
    }

    @GetMapping(params = "locationId")
    public List<User> byLocation(@RequestParam Long locationId) {
        return userService.findByLocation(locationId);
    }

    @PostMapping("/login")
    public User login(@RequestParam String email, @RequestParam String password) {
        if (!userService.authenticate(email, password))
            throw new RuntimeException("Invalid credentials");
        return userService.getByEmail(email);
    }
}