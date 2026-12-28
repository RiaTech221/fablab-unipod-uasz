package com.unipod.fablearn.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "maintenance_logs")
public class MaintenanceLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "machine_ref", nullable = false, length = 80)
    private String machineRef;

    @Column(name = "date_op", nullable = false, length = 40)
    private String dateOp;

    @Column(name = "code_op", length = 40)
    private String codeOp = "";

    @Column(name = "element_machine", nullable = false, length = 150)
    private String elementMachine;

    @Column(name = "operation_realisee", nullable = false, columnDefinition = "TEXT")
    private String operationRealisee;

    @Column(length = 60)
    private String frequence = "Chaque usage";

    @Column(length = 40)
    private String duree = "10 min";

    @Column(length = 60)
    private String resultat = "Conforme";

    @Column(name = "realise_par", nullable = false, length = 150)
    private String realisePar;

    @Column(name = "prochaine_echeance", length = 60)
    private String prochaineEcheance = "";

    @Column(columnDefinition = "TEXT")
    private String observations = "";

    @Column(length = 60)
    private String visa = "Signé";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getMachineRef() { return machineRef; }
    public void setMachineRef(String machineRef) { this.machineRef = machineRef; }
    public String getDateOp() { return dateOp; }
    public void setDateOp(String dateOp) { this.dateOp = dateOp; }
    public String getCodeOp() { return codeOp; }
    public void setCodeOp(String codeOp) { this.codeOp = codeOp; }
    public String getElementMachine() { return elementMachine; }
    public void setElementMachine(String elementMachine) { this.elementMachine = elementMachine; }
    public String getOperationRealisee() { return operationRealisee; }
    public void setOperationRealisee(String operationRealisee) { this.operationRealisee = operationRealisee; }
    public String getFrequence() { return frequence; }
    public void setFrequence(String frequence) { this.frequence = frequence; }
    public String getDuree() { return duree; }
    public void setDuree(String duree) { this.duree = duree; }
    public String getResultat() { return resultat; }
    public void setResultat(String resultat) { this.resultat = resultat; }
    public String getRealisePar() { return realisePar; }
    public void setRealisePar(String realisePar) { this.realisePar = realisePar; }
    public String getProchaineEcheance() { return prochaineEcheance; }
    public void setProchaineEcheance(String prochaineEcheance) { this.prochaineEcheance = prochaineEcheance; }
    public String getObservations() { return observations; }
    public void setObservations(String observations) { this.observations = observations; }
    public String getVisa() { return visa; }
    public void setVisa(String visa) { this.visa = visa; }
}
