package com.unipod.fablearn.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "parc_machines")
public class ParcMachine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ref_inventaire", nullable = false, length = 80)
    private String refInventaire;

    @Column(nullable = false, length = 200)
    private String equipement;

    @Column(length = 120)
    private String atelier = "FabLab Central";

    @Column(length = 120)
    private String site = "UNIPOD-UASZ";

    @Column(name = "serial_number", length = 120)
    private String serialNumber = "À renseigner";

    @Column(length = 150)
    private String location = "Atelier Principal";

    @Column(length = 150)
    private String responsable = "UNIPOD-UASZ";

    @Column(name = "date_mise_en_service", length = 40)
    private String dateMiseEnService = "";

    @Column(nullable = false, length = 60)
    private String statut = "Opérationnelle";

    @Column(nullable = false, length = 60)
    private String etat = "Vérifié";

    @Column(nullable = false)
    private Integer quantite = 1;

    @Column(length = 255)
    private String documentation = "";

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getRefInventaire() { return refInventaire; }
    public void setRefInventaire(String refInventaire) { this.refInventaire = refInventaire; }
    public String getEquipement() { return equipement; }
    public void setEquipement(String equipement) { this.equipement = equipement; }
    public String getAtelier() { return atelier; }
    public void setAtelier(String atelier) { this.atelier = atelier; }
    public String getSite() { return site; }
    public void setSite(String site) { this.site = site; }
    public String getSerialNumber() { return serialNumber; }
    public void setSerialNumber(String serialNumber) { this.serialNumber = serialNumber; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getResponsable() { return responsable; }
    public void setResponsable(String responsable) { this.responsable = responsable; }
    public String getDateMiseEnService() { return dateMiseEnService; }
    public void setDateMiseEnService(String dateMiseEnService) { this.dateMiseEnService = dateMiseEnService; }
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    public String getEtat() { return etat; }
    public void setEtat(String etat) { this.etat = etat; }
    public Integer getQuantite() { return quantite; }
    public void setQuantite(Integer quantite) { this.quantite = quantite; }
    public String getDocumentation() { return documentation; }
    public void setDocumentation(String documentation) { this.documentation = documentation; }
}
