package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.MaintenancePlan;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MaintenancePlanRepository extends JpaRepository<MaintenancePlan, Long> {
    List<MaintenancePlan> findAllByOrderByIdAsc();
}
