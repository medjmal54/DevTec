 package com.devtec.gestion_stages.service;

import com.devtec.gestion_stages.dto.MentorRequest;
import com.devtec.gestion_stages.dto.MentorResponse;
import com.devtec.gestion_stages.dto.PaginationResponse;
import com.devtec.gestion_stages.entity.Mentor;
import com.devtec.gestion_stages.exception.ResourceNotFoundException;
import com.devtec.gestion_stages.repository.MentorRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@Service
@Transactional
public class MentorService {

    private final MentorRepository mentorRepository;

    public MentorService(MentorRepository mentorRepository) {
        this.mentorRepository = mentorRepository;
    }

    public MentorResponse createMentor(MentorRequest request) {
        log.info("Creating mentor: {}", request.nom());
        Mentor mentor = new Mentor();
        mentor.setNom(request.nom());
        mentor.setSpecialite(request.specialite());
        Mentor saved = mentorRepository.save(mentor);
        log.info("Mentor created with id: {}", saved.getId());
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<MentorResponse> findAll() {
        log.debug("Finding all mentors");
        return mentorRepository.findAll().stream()
            .map(this::toResponse)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PaginationResponse<MentorResponse> findPage(int page, String search) {
        String query = search.trim();
        Page<Mentor> mentors = mentorRepository.findByNomContainingIgnoreCaseOrSpecialiteContainingIgnoreCase(
            query, query, PageRequest.of(page, 5, Sort.by(Sort.Direction.ASC, "id")));
        return new PaginationResponse<>(
            mentors.getContent().stream().map(this::toResponse).toList(),
            mentors.getTotalElements(),
            mentors.getTotalPages(),
            mentors.getNumber(),
            mentors.getSize()
        );
    }

    @Transactional(readOnly = true)
    public Optional<MentorResponse> findById(Long id) {
        log.debug("Finding mentor by id: {}", id);
        return mentorRepository.findById(id).map(this::toResponse);
    }

    public MentorResponse updateMentor(Long id, MentorRequest request) {
        log.info("Updating mentor with id: {}", id);
        Mentor mentor = mentorRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Mentor not found with id: " + id));
        mentor.setNom(request.nom());
        mentor.setSpecialite(request.specialite());
        Mentor saved = mentorRepository.save(mentor);
        log.info("Mentor updated with id: {}", saved.getId());
        return toResponse(saved);
    }

    private MentorResponse toResponse(Mentor mentor) {
        return new MentorResponse(mentor.getId(), mentor.getNom(), mentor.getSpecialite());
    }

    public void deleteMentor(Long id) {
        log.info("Deleting mentor with id: {}", id);
        Mentor mentor = mentorRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Mentor not found with id: " + id));
        mentorRepository.delete(mentor);
    }
}