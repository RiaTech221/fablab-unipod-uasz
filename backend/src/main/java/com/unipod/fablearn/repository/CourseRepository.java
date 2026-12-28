package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findAllByOrderByIdDesc();
    List<Course> findByTrainerIdOrderByIdDesc(Long trainerId);
    boolean existsByTitle(String title);
}
