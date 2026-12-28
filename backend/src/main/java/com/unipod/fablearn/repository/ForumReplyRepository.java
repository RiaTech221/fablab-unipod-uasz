package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.ForumReply;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ForumReplyRepository extends JpaRepository<ForumReply, Long> {
    List<ForumReply> findByTopicIdOrderByIdAsc(Long topicId);
    long countByTopicId(Long topicId);
}
