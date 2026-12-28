package com.unipod.fablearn.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "anomalies")
public class Anomaly {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "date_signalement", nullable = false, length = 40)
    private String dateSignalement;

    @Column(name = "ref_panne", nullable = false, length = 80)
    private String refPanne;

    @Column(name = "machine_ref", nullable = false, length = 80)
    private String machineRef;

    @Column(length = 150)
    private String activite = "";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String symptome;

    @Column(nullable = false, length = 40)
    private String gravite = "Moyenne";

    @Column(nullable = false)
    private Boolean immobilisee = false;

    @Column(name = "signale_par", nullable = false, length = 150)
    private String signalePar;

    @Column(nullable = false, length = 60)
    private String statut = "Ouverte";

    @Column(name = "action_corrective", columnDefinition = "TEXT")
    private String actionCorrective = "";

    @Column(name = "piece_remplacee", length = 150)
    private String pieceRemplacee = "Aucune";

    @Column(length = 60)
    private String indisponibilite = "";

    @Column(name = "date_cloture", length = 40)
    private String dateCloture = "";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDateSignalement() { return dateSignalement; }
    public void setDateSignalement(String dateSignalement) { this.dateSignalement = dateSignalement; }
    public String getRefPanne() { return refPanne; }
    public void setRefPanne(String refPanne) { this.refPanne = refPanne; }
    public String getMachineRef() { return machineRef; }
    public void setMachineRef(String machineRef) { this.machineRef = machineRef; }
    public String getActivite() { return activite; }
    public void setActivite(String activite) { this.activite = activite; }
    public String getSymptome() { return symptome; }
    public void setSymptome(String symptome) { this.symptome = symptome; }
    public String getGravite() { return gravite; }
    public void setGravite(String gravite) { this.gravite = gravite; }
    public Boolean getImmobilisee() { return immobilisee; }
    public void setImmobilisee(Boolean immobilisee) { this.immobilisee = immobilisee; }
    public String getSignalePar() { return signalePar; }
    public void setSignalePar(String signalePar) { this.signalePar = signalePar; }
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    public String getActionCorrective() { return actionCorrective; }
    public void setActionCorrective(String actionCorrective) { this.actionCorrective = actionCorrective; }
    public String getPieceRemplacee() { return pieceRemplacee; }
    public void setPieceRemplacee(String pieceRemplacee) { this.pieceRemplacee = pieceRemplacee; }
    public String getIndisponibilite() { return indisponibilite; }
    public void setIndisponibilite(String indisponibilite) { this.indisponibilite = indisponibilite; }
    public String getDateCloture() { return dateCloture; }
    public void setDateCloture(String dateCloture) { this.dateCloture = dateCloture; }
}
