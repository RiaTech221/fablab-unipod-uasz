package com.unipod.fablearn.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "maintenance_plan")
public class MaintenancePlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "machine_ref", nullable = false, length = 80)
    private String machineRef;

    @Column(nullable = false, length = 40)
    private String code;

    @Column(nullable = false)
    private String operation;

    @Column(nullable = false, length = 150)
    private String organe;

    @Column(nullable = false, length = 80)
    private String periodicite;

    @Column(name = "prochaine_echeance", length = 60)
    private String prochaineEcheance = "À planifier";

    @Column(columnDefinition = "TEXT")
    private String consigne = "";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getMachineRef() { return machineRef; }
    public void setMachineRef(String machineRef) { this.machineRef = machineRef; }
    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }
    public String getOperation() { return operation; }
    public void setOperation(String operation) { this.operation = operation; }
    public String getOrgane() { return organe; }
    public void setOrgane(String organe) { this.organe = organe; }
    public String getPeriodicite() { return periodicite; }
    public void setPeriodicite(String periodicite) { this.periodicite = periodicite; }
    public String getProchaineEcheance() { return prochaineEcheance; }
    public void setProchaineEcheance(String prochaineEcheance) { this.prochaineEcheance = prochaineEcheance; }
    public String getConsigne() { return consigne; }
    public void setConsigne(String consigne) { this.consigne = consigne; }
}
