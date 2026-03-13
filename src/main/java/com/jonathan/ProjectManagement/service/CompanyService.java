package com.jonathan.ProjectManagement.service;

import com.jonathan.ProjectManagement.exception.DuplicateResourceException;
import com.jonathan.ProjectManagement.exception.ResourceNotFoundException;
import com.jonathan.ProjectManagement.model.Company;
import com.jonathan.ProjectManagement.model.CompanyDto;
import com.jonathan.ProjectManagement.model.CompanyStatus;
import com.jonathan.ProjectManagement.repository.CompanyRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CompanyService {

    private final CompanyRepository companyRepo;

    public CompanyService(CompanyRepository companyRepo) {
        this.companyRepo = companyRepo;
    }

    @Transactional(readOnly = true)
    public Page<Company> list(Pageable pageable) {
        return companyRepo.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public Page<Company> listByIndustry(String industry, Pageable pageable) {
        return companyRepo.findByIndustryContainingIgnoreCase(industry, pageable);
    }

    @Transactional(readOnly = true)
    public Page<CompanyDto> search(String query, Pageable pageable) {
        return companyRepo.findByNameContainingIgnoreCaseOrIndustryContainingIgnoreCase(query, query, pageable);
    }

    @Transactional(readOnly = true)
    public Company get(Long id) {
        return companyRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found id=" + id));
    }

    @Transactional(readOnly = true)
    public Company getWithLocation(Long id) {
        return companyRepo.findWithLocationByCompanyId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Company not found id=" + id));
    }

    @Transactional
    public Company create(Company company) {
        validateUniqueName(company.getName());
        company.setCreatedAt(LocalDateTime.now());
        company.setUpdatedAt(company.getCreatedAt());
        return companyRepo.save(company);
    }

    @Transactional
    public Company update(Long id, Company patch) {
        Company existing = get(id);

        if (patch.getName() != null &&
                !existing.getName().equalsIgnoreCase(patch.getName())) {
            validateUniqueName(patch.getName());
            existing.setName(patch.getName());
        }

        if (patch.getDescription() != null)
            existing.setDescription(patch.getDescription());
        if (patch.getIndustry() != null)
            existing.setIndustry(patch.getIndustry());
        if (patch.getLocation() != null)
            existing.setLocation(patch.getLocation());
        if (patch.getWebsite() != null)
            existing.setWebsite(patch.getWebsite());
        if (patch.getContactInfo() != null)
            existing.setContactInfo(patch.getContactInfo());
        if (patch.getStatus() != null)
            existing.setStatus(patch.getStatus());

        existing.setUpdatedAt(LocalDateTime.now());
        return existing;

    }

    @Transactional
    public void delete(Long id) {
        if (!companyRepo.existsById(id))
            throw new ResourceNotFoundException("Company not found id=" + id);
        companyRepo.deleteById(id);
    }

    @Transactional
    public void deactivate(Long id) {
        Company c = get(id);
        c.setStatus(CompanyStatus.INACTIVE);
        c.setUpdatedAt(LocalDateTime.now());
        companyRepo.save(c);
    }

    @Transactional
    public void bulkIndustryUpdate(String from, String to) {
        List<Company> companies = companyRepo.findByIndustryContainingIgnoreCase(from, Pageable.unpaged())
                .getContent();
        companies.forEach(c -> {
            c.setIndustry(to);
            c.setUpdatedAt(LocalDateTime.now());
        });
        companyRepo.saveAll(companies);
    }

    @Transactional
    public void touch(List<Long> ids) {
        companyRepo.touch(ids);
    }

    @Transactional(readOnly = true)
    public Page<CompanyDto> listProjected(Pageable pageable) {
        return companyRepo.findAllProjected(pageable);
    }

    private void validateUniqueName(String name) {
        if (companyRepo.existsByNameIgnoreCase(name))
            throw new DuplicateResourceException("Company name already exists: " + name);
    }
}