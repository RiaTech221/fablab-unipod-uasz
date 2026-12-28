package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.Design;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DesignRepository extends JpaRepository<Design, Long> {
    List<Design> findAllByOrderByIdDesc();
    List<Design> findByTrainerIdOrderByIdDesc(Long trainerId);
}
