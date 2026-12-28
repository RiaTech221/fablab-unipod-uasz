package com.unipod.fablearn.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "designs")
public class Design {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trainer_id", nullable = false)
    private User trainer;

    @Column(nullable = false)
    private String title;

    @Column(name = "machine_type", nullable = false, length = 100)
    private String machineType;

    @Column(name = "file_format", nullable = false, length = 80)
    private String fileFormat;

    @Column(nullable = false, length = 150)
    private String material = "Contreplaqué 3mm / PLA";

    @Column(nullable = false, length = 120)
    private String dimensions = "120 x 80 x 60 mm";

    @Column(nullable = false)
    private Integer price = 500;

    @Column(nullable = false, length = 16)
    private String currency = "FCFA";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String summary;

    @Column(name = "svg_preview", columnDefinition = "TEXT")
    private String svgPreview = "";

    @Column(name = "download_content", nullable = false, columnDefinition = "TEXT")
    private String downloadContent;

    @Column(name = "download_filename", nullable = false, length = 200)
    private String downloadFilename;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public User getTrainer() { return trainer; }
    public void setTrainer(User trainer) { this.trainer = trainer; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getMachineType() { return machineType; }
    public void setMachineType(String machineType) { this.machineType = machineType; }
    public String getFileFormat() { return fileFormat; }
    public void setFileFormat(String fileFormat) { this.fileFormat = fileFormat; }
    public String getMaterial() { return material; }
    public void setMaterial(String material) { this.material = material; }
    public String getDimensions() { return dimensions; }
    public void setDimensions(String dimensions) { this.dimensions = dimensions; }
    public Integer getPrice() { return price; }
    public void setPrice(Integer price) { this.price = price; }
    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    public String getSvgPreview() { return svgPreview; }
    public void setSvgPreview(String svgPreview) { this.svgPreview = svgPreview; }
    public String getDownloadContent() { return downloadContent; }
    public void setDownloadContent(String downloadContent) { this.downloadContent = downloadContent; }
    public String getDownloadFilename() { return downloadFilename; }
    public void setDownloadFilename(String downloadFilename) { this.downloadFilename = downloadFilename; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
