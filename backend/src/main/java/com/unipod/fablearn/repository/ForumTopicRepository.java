package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.ForumTopic;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ForumTopicRepository extends JpaRepository<ForumTopic, Long> {
    List<ForumTopic> findAllByOrderByPinnedDescIdDesc();
    List<ForumTopic> findAllByOrderByViewsDescIdDesc();
}
