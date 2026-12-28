package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.DesignPurchase;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface DesignPurchaseRepository extends JpaRepository<DesignPurchase, Long> {
    Optional<DesignPurchase> findByUserIdAndDesignId(Long userId, Long designId);
    boolean existsByUserIdAndDesignId(Long userId, Long designId);
    List<DesignPurchase> findByUserIdOrderByIdDesc(Long userId);
    List<DesignPurchase> findByDesignTrainerIdOrderByIdDesc(Long trainerId);
    long countByDesignId(Long designId);
    List<DesignPurchase> findByDesignId(Long designId);
}
