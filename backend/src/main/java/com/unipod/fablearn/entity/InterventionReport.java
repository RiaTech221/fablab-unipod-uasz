package com.unipod.fablearn.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "intervention_reports")
public class InterventionReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ref_panne", nullable = false, length = 80)
    private String refPanne;

    @Column(name = "machine_ref", nullable = false, length = 80)
    private String machineRef;

    @Column(name = "date_heure", nullable = false, length = 60)
    private String dateHeure;

    @Column(nullable = false, length = 150)
    private String intervenant;

    @Column(name = "anomalie_signalee", nullable = false, columnDefinition = "TEXT")
    private String anomalieSignalee;

    @Column(name = "mise_en_securite", columnDefinition = "TEXT")
    private String miseEnSecurite = "";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String diagnostic;

    @Column(name = "cause_retenue", columnDefinition = "TEXT")
    private String causeRetenue = "";

    @Column(name = "action_autorisee", nullable = false, columnDefinition = "TEXT")
    private String actionAutorisee;

    @Column(name = "pieces_remplacees", length = 150)
    private String piecesRemplacees = "Aucune";

    @Column(name = "test_final", length = 255)
    private String testFinal = "Essai conforme";

    @Column(nullable = false, length = 60)
    private String resultat = "Conforme";

    @Column(nullable = false, length = 120)
    private String decision = "Remise en service";

    @Column(length = 60)
    private String visa = "Validé";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getRefPanne() { return refPanne; }
    public void setRefPanne(String refPanne) { this.refPanne = refPanne; }
    public String getMachineRef() { return machineRef; }
    public void setMachineRef(String machineRef) { this.machineRef = machineRef; }
    public String getDateHeure() { return dateHeure; }
    public void setDateHeure(String dateHeure) { this.dateHeure = dateHeure; }
    public String getIntervenant() { return intervenant; }
    public void setIntervenant(String intervenant) { this.intervenant = intervenant; }
    public String getAnomalieSignalee() { return anomalieSignalee; }
    public void setAnomalieSignalee(String anomalieSignalee) { this.anomalieSignalee = anomalieSignalee; }
    public String getMiseEnSecurite() { return miseEnSecurite; }
    public void setMiseEnSecurite(String miseEnSecurite) { this.miseEnSecurite = miseEnSecurite; }
    public String getDiagnostic() { return diagnostic; }
    public void setDiagnostic(String diagnostic) { this.diagnostic = diagnostic; }
    public String getCauseRetenue() { return causeRetenue; }
    public void setCauseRetenue(String causeRetenue) { this.causeRetenue = causeRetenue; }
    public String getActionAutorisee() { return actionAutorisee; }
    public void setActionAutorisee(String actionAutorisee) { this.actionAutorisee = actionAutorisee; }
    public String getPiecesRemplacees() { return piecesRemplacees; }
    public void setPiecesRemplacees(String piecesRemplacees) { this.piecesRemplacees = piecesRemplacees; }
    public String getTestFinal() { return testFinal; }
    public void setTestFinal(String testFinal) { this.testFinal = testFinal; }
    public String getResultat() { return resultat; }
    public void setResultat(String resultat) { this.resultat = resultat; }
    public String getDecision() { return decision; }
    public void setDecision(String decision) { this.decision = decision; }
    public String getVisa() { return visa; }
    public void setVisa(String visa) { this.visa = visa; }
}
