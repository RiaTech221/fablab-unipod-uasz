package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.InterventionReport;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InterventionReportRepository extends JpaRepository<InterventionReport, Long> {
    List<InterventionReport> findAllByOrderByIdDesc();
}
