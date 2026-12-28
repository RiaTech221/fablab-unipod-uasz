package com.unipod.fablearn.controller;

import com.unipod.fablearn.entity.ContactMessage;
import com.unipod.fablearn.entity.MachineBooking;
import com.unipod.fablearn.entity.User;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.repository.ContactMessageRepository;
import com.unipod.fablearn.repository.MachineBookingRepository;
import com.unipod.fablearn.repository.TrainerServiceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class BookingAndServiceController {

    private final MachineBookingRepository bookingRepo;
    private final TrainerServiceRepository serviceRepo;
    private final ContactMessageRepository contactRepo;

    public BookingAndServiceController(
            MachineBookingRepository bookingRepo,
            TrainerServiceRepository serviceRepo,
            ContactMessageRepository contactRepo
    ) {
        this.bookingRepo = bookingRepo;
        this.serviceRepo = serviceRepo;
        this.contactRepo = contactRepo;
    }

    @GetMapping("/bookings")
    @Transactional(readOnly = true)
    public Map<String, Object> listBookings(@AuthenticationPrincipal User user) {
        List<Map<String, Object>> allSlots = bookingRepo.findAllByOrderByBookingDateAsc().stream().map(b -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("machine_name", b.getMachineName());
            m.put("booking_date", b.getBookingDate());
            m.put("time_slot", b.getTimeSlot());
            return m;
        }).toList();

        List<Map<String, Object>> myBookings = user == null ? List.of() :
                bookingRepo.findByUserIdOrderByIdDesc(user.getId()).stream().map(b -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", b.getId());
                    m.put("machine_name", b.getMachineName());
                    m.put("booking_date", b.getBookingDate());
                    m.put("time_slot", b.getTimeSlot());
                    m.put("project_note", b.getProjectNote());
                    m.put("created_at", b.getCreatedAt());
                    return m;
                }).toList();

        return Map.of("allSlots", allSlots, "myBookings", myBookings);
    }

    @PostMapping("/bookings")
    @Transactional
    public ResponseEntity<Map<String, Object>> createBooking(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connectez-vous pour réserver une machine.");
        String machine = str(body.get("machine_name")).trim();
        String date = str(body.get("booking_date")).trim();
        String slot = str(body.get("time_slot")).trim();
        String note = str(body.get("project_note")).trim();

        if (machine.isEmpty() || date.isEmpty() || slot.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Machine, date et créneau requis.");
        }
        if (bookingRepo.existsByMachineNameAndBookingDateAndTimeSlot(machine, date, slot)) {
            throw new ApiException(HttpStatus.CONFLICT, "Ce créneau est déjà réservé sur cette machine.");
        }

        MachineBooking b = new MachineBooking();
        b.setUser(user);
        b.setMachineName(machine);
        b.setBookingDate(date);
        b.setTimeSlot(slot);
        b.setProjectNote(note);
        bookingRepo.save(b);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("message", "Créneau réservé sur " + machine + " !"));
    }

    @DeleteMapping("/my/bookings/{id}")
    @Transactional
    public Map<String, Object> deleteMyBooking(@PathVariable Long id, @AuthenticationPrincipal User user) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connexion requise.");
        bookingRepo.deleteByIdAndUserId(id, user.getId());
        return Map.of("ok", true);
    }

    @GetMapping("/services")
    @Transactional(readOnly = true)
    public Map<String, Object> listServices() {
        List<Map<String, Object>> list = serviceRepo.findByActiveTrueOrderByIdDesc().stream().map(s -> {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("id", s.getId());
            m.put("title", s.getTitle());
            m.put("category", s.getCategory());
            m.put("price", s.getPrice());
            m.put("delay_text", s.getDelayText());
            m.put("description", s.getDescription());
            m.put("active", s.getActive());
            m.put("trainer_name", s.getTrainer().getName());
            return m;
        }).toList();
        return Map.of("services", list);
    }

    @PostMapping("/contact")
    @Transactional
    public ResponseEntity<Map<String, Object>> sendContact(@RequestBody Map<String, Object> body) {
        String name = str(body.get("name")).trim();
        String email = str(body.get("email")).trim();
        String subject = str(body.get("subject")).trim();
        String message = str(body.get("message")).trim();

        if (name.isEmpty() || email.isEmpty() || message.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Nom, email et message sont requis.");
        }

        ContactMessage cm = new ContactMessage();
        cm.setName(name);
        cm.setEmail(email);
        cm.setSubject(subject.isEmpty() ? "Demande d'information" : subject);
        cm.setMessage(message);
        contactRepo.save(cm);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("ok", true, "message", "Message envoyé au FabLab UNIPOD-UASZ !"));
    }

    private static String str(Object o) { return o == null ? "" : String.valueOf(o); }
}
