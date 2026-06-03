# Department-Employee One-to-Many Mapping API

This repository contains a Spring Boot REST API demonstrating a bidirectional `One-to-Many` database mapping relationship between **Departments** and **Employees** using Spring Data JPA. The application features full CRUD operations, a Data Transfer Object (DTO) architecture, strict request body validation, stateless role-based security, and live OpenAPI/Swagger documentation.

---

## 🛠️ Tech Stack & Key Frameworks
* **Java Platform**: Version 21
* **Core Framework**: Spring Boot 4.0.6 (Data JPA, Web MVC, Validation, Security)
* **Database Driver**: MySQL Connector/J
* **Object Mapping**: ModelMapper 3.2.0
* **Boilerplate Reduction**: Project Lombok
* **Documentation Engine**: SpringDoc OpenAPI UI 3.0.2

---

## 🏗️ Architecture & Database Modeling

The data layer models a classic relational relationship where a single Department owns multiple Employees, and an individual Employee belongs exclusively to one Department.

┌───────────────────┐               ┌───────────────────┐
│    DEPARTMENTS    │               │     EMPLOYEES     │
├───────────────────┤               ├───────────────────┤
│ id (PK, Identity) │1             *│ id (PK, Identity) │
│ dept_name (Unique)├─── Cascade ──>│ emp_name          │
│ dept_location     │               │ email (Unique)    │
└───────────────────┘               │ salary            │
│ dept_id (FK)      │


### Cascade & Lifecycle Rules
The association uses `cascade = CascadeType.ALL` combined with `orphanRemoval = true`. Saving, updating, or deleting a parent `Department` entity automatically synchronizes, updates, or cleans up its children `Employee` rows inside the database.

---

## ⚙️ Application Configuration (`application.properties`)

The application expects a local MySQL instance running on port `3306` with a database named `one_to_many_demo`.

---

## Properties
server.port=8080
spring.application.name=Department-Employee-One-to-Many-Mapping

# MySQL Connection Configurations
spring.datasource.url=jdbc:mysql://localhost:3306/one_to_many_demo
spring.datasource.username=root
spring.datasource.password=root
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

# JPA / Hibernate Settings
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

# Swagger Documentation Path
springdoc.swagger-ui.path=/swagger-ui.html

---

## 🔐 Security Configuration & Authorization Roles

All API endpoints are protected using HTTP Basic Authentication over a Stateless Session Creation Policy. The system registers two default in-memory users for testing:  UsernamePasswordRolesAssigned Privileges / Allowed Methodsuseruser123USERRead-Only Access (GET)  adminadmin123ADMINFull Access (GET, POST, PUT, DELETE)  