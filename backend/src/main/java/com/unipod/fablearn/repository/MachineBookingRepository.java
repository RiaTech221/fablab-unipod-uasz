package com.unipod.fablearn.repository;

import com.unipod.fablearn.entity.MachineBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MachineBookingRepository extends JpaRepository<MachineBooking, Long> {
    List<MachineBooking> findAllByOrderByBookingDateAsc();
    List<MachineBooking> findAllByOrderByIdDesc();
    List<MachineBooking> findByUserIdOrderByIdDesc(Long userId);
    boolean existsByMachineNameAndBookingDateAndTimeSlot(String machineName, String bookingDate, String timeSlot);
    void deleteByIdAndUserId(Long id, Long userId);
}
