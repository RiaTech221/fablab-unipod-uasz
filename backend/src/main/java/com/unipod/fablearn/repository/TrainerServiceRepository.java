package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.TrainerService;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TrainerServiceRepository extends JpaRepository<TrainerService, Long> {
    List<TrainerService> findByActiveTrueOrderByIdDesc();
    List<TrainerService> findByTrainerIdOrderByIdDesc(Long trainerId);
}
