package com.unipod.fablearn.controller;

import com.unipod.fablearn.entity.ForumReply;
import com.unipod.fablearn.entity.ForumTopic;
import com.unipod.fablearn.entity.User;
import com.unipod.fablearn.exception.ApiException;
import com.unipod.fablearn.repository.ForumReplyRepository;
import com.unipod.fablearn.repository.ForumTopicRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/forum")
public class ForumController {

    private final ForumTopicRepository topicRepo;
    private final ForumReplyRepository replyRepo;

    public ForumController(ForumTopicRepository topicRepo, ForumReplyRepository replyRepo) {
        this.topicRepo = topicRepo;
        this.replyRepo = replyRepo;
    }

    @GetMapping("/topics")
    @Transactional(readOnly = true)
    public Map<String, Object> listTopics(
            @RequestParam(required = false, defaultValue = "latest") String sort,
            @RequestParam(required = false) String category
    ) {
        String cat = category == null ? "" : category.trim();
        List<ForumTopic> raw = "top".equalsIgnoreCase(sort)
                ? topicRepo.findAllByOrderByViewsDescIdDesc()
                : topicRepo.findAllByOrderByPinnedDescIdDesc();

        List<Map<String, Object>> topics = raw.stream()
                .filter(t -> cat.isEmpty() || "Toutes".equalsIgnoreCase(cat) || t.getCategory().equalsIgnoreCase(cat))
                .map(t -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("id", t.getId());
                    m.put("title", t.getTitle());
                    m.put("category", t.getCategory());
                    m.put("body", t.getBody());
                    m.put("views", t.getViews());
                    m.put("pinned", Boolean.TRUE.equals(t.getPinned()));
                    m.put("author_name", t.getUser().getName());
                    m.put("author_role", t.getUser().getRole());
                    m.put("reply_count", replyRepo.countByTopicId(t.getId()));
                    m.put("created_at", t.getCreatedAt());
                    return m;
                }).toList();

        return Map.of("topics", topics);
    }

    @GetMapping("/topics/{id}")
    @Transactional
    public Map<String, Object> getTopic(@PathVariable Long id) {
        ForumTopic t = topicRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sujet introuvable."));
        t.setViews(t.getViews() + 1);
        topicRepo.save(t);

        Map<String, Object> topicMap = new LinkedHashMap<>();
        topicMap.put("id", t.getId());
        topicMap.put("title", t.getTitle());
        topicMap.put("category", t.getCategory());
        topicMap.put("body", t.getBody());
        topicMap.put("views", t.getViews());
        topicMap.put("pinned", Boolean.TRUE.equals(t.getPinned()));
        topicMap.put("author_name", t.getUser().getName());
        topicMap.put("author_role", t.getUser().getRole());
        topicMap.put("created_at", t.getCreatedAt());

        List<Map<String, Object>> replies = replyRepo.findByTopicIdOrderByIdAsc(id).stream().map(r -> {
            Map<String, Object> rm = new LinkedHashMap<>();
            rm.put("id", r.getId());
            rm.put("body", r.getBody());
            rm.put("author_name", r.getUser().getName());
            rm.put("author_role", r.getUser().getRole());
            rm.put("created_at", r.getCreatedAt());
            return rm;
        }).toList();

        return Map.of("topic", topicMap, "replies", replies);
    }

    @PostMapping("/topics")
    @Transactional
    public ResponseEntity<Map<String, Object>> createTopic(
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connectez-vous pour créer un sujet.");
        String title = str(body.get("title")).trim();
        String content = str(body.get("body")).trim();
        String category = str(body.get("category")).trim();
        if (title.isEmpty() || content.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Titre et message requis.");
        }

        ForumTopic t = new ForumTopic();
        t.setUser(user);
        t.setTitle(title);
        t.setCategory(category.isEmpty() ? "Projets" : category);
        t.setBody(content);
        t = topicRepo.save(t);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("id", t.getId(), "message", "Sujet publié !"));
    }

    @PostMapping("/topics/{id}/replies")
    @Transactional
    public ResponseEntity<Map<String, Object>> addReply(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, Object> body
    ) {
        if (user == null) throw new ApiException(HttpStatus.UNAUTHORIZED, "Connectez-vous pour répondre.");
        ForumTopic topic = topicRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Sujet introuvable."));
        String content = str(body.get("body")).trim();
        if (content.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "Message vide.");

        ForumReply r = new ForumReply();
        r.setTopic(topic);
        r.setUser(user);
        r.setBody(content);
        replyRepo.save(r);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Réponse ajoutée !"));
    }

    private static String str(Object o) { return o == null ? "" : String.valueOf(o); }
}
