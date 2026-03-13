package com.jonathan.ProjectManagement.controller;

import com.jonathan.ProjectManagement.model.Company;
import com.jonathan.ProjectManagement.model.CompanyDto;
import com.jonathan.ProjectManagement.service.CompanyService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/companies")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @GetMapping
    public Page<CompanyDto> list(@RequestParam(required = false) String search, Pageable pageable) {
        if (search != null && !search.isBlank()) {
            return companyService.search(search, pageable);
        }
        return companyService.listProjected(pageable);
    }

    @GetMapping(params = "industry")
    public Page<Company> listByIndustry(@RequestParam String industry, Pageable pageable) {
        return companyService.listByIndustry(industry, pageable);
    }

    @GetMapping("/{id}")
    public Company get(@PathVariable Long id) {
        return companyService.get(id);
    }

    @GetMapping("/{id}/location")
    public Company getWithLocation(@PathVariable Long id) {
        return companyService.getWithLocation(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Company create(@Validated @RequestBody Company company) {
        return companyService.create(company);
    }

    @PutMapping("/{id}")
    public Company update(@PathVariable Long id, @Validated @RequestBody Company company) {
        return companyService.update(id, company);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        companyService.delete(id);
    }

    @PatchMapping("/{id}/deactivate")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deactivate(@PathVariable Long id) {
        companyService.deactivate(id);
    }

    @PostMapping("/bulk/industry")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void bulkIndustryUpdate(@RequestParam String from, @RequestParam String to) {
        companyService.bulkIndustryUpdate(from, to);
    }

    @PostMapping("/bulk/touch")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void touch(@RequestBody List<Long> ids) {
        companyService.touch(ids);
    }
}