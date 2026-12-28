package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.ParcMachine;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ParcMachineRepository extends JpaRepository<ParcMachine, Long> {
    List<ParcMachine> findAllByOrderByIdAsc();
}
