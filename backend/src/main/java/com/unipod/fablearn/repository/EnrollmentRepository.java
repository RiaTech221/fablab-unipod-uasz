package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    Optional<Enrollment> findByUserIdAndCourseId(Long userId, Long courseId);
    boolean existsByUserIdAndCourseId(Long userId, Long courseId);
    List<Enrollment> findByUserIdOrderByIdDesc(Long userId);
    List<Enrollment> findByCourseTrainerIdOrderByIdDesc(Long trainerId);
    long countByCourseId(Long courseId);
    List<Enrollment> findByCourseId(Long courseId);
}
