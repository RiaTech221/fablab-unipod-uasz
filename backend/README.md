# Backend — FabLab UNIPOD-UASZ (Spring Boot 3 + MySQL)

API REST Java 21 / Spring Boot 3.4 avec Spring Security (JWT + BCrypt), Spring Data JPA, Flyway (MySQL 8) et documentation interactive OpenAPI / Swagger.

## Commandes utiles

```bash
# Lancer les tests d'intégration (MockMvc + H2 mode MySQL + Flyway)
./mvnw test

# Compiler et packager le JAR
./mvnw clean package

# Démarrer l'API en local (nécessite MySQL 8 ou docker compose up mysql)
./mvnw spring-boot:run
```

## Variables d'environnement
Copiez `.env.example` et renseignez vos accès MySQL, votre `JWT_SECRET` et `CORS_ALLOWED_ORIGINS`.

## Documentation API
Une fois démarré :
- Health check : `GET /api/health`
- Swagger UI : `GET /swagger-ui.html`
