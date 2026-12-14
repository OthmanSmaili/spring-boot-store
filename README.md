# 🛒 E-Commerce Backend API — Spring Boot, JPA, Security & Stripe

A comprehensive **E-Commerce Backend Application** built with **Spring Boot**.  
It provides a set of **RESTful APIs** for managing products, users, orders, and payments, featuring **Spring Data JPA**, **Spring Security**, **Spring MVC**, and **Stripe** integration for seamless payment processing.

---

## 🚀 Features

- **RESTful API Design** — clean, modular, and scalable architecture following REST principles
- **Spring Data JPA** — robust database layer with repository abstraction
- **Spring Security** — JWT-based authentication and role-based authorization
- **Stripe Integration** — secure and modern payment processing
- **Exception Handling** — global error handling with standardized responses
- **DTOs & Validation** — input validation using Jakarta Validation API
- **Layered Architecture** — controller, service, repository separation for maintainability

---

## 🧰 Tech Stack

| Layer | Technology                        |
|-------|-----------------------------------|
| **Framework** | Spring Boot 3.5.6                 |
| **API Architecture** | Spring MVC (REST)                 |
| **Database** | MySQL (via JPA/Hibernate)         |
| **Security** | Spring Security + JWT             |
| **Payment Gateway** | Stripe                            |
| **Build Tool** | Maven                             |
| **Language** | Java 25                           |
| **IDE Support** | IntelliJ IDEA / VS Code / Eclipse |


## 🖼️ Product Images

Admins upload up to 6 images per product from **Admin → Products** (the first one is the main image shown on cards, in the cart and in orders). The browser scales photos down to 1600px and re-encodes them before uploading; the server accepts JPEG, PNG and WebP files up to 5 MB.

The demo products come with AI-generated photos bundled in `src/main/resources/demo-images/products/`; delete or replace them from the admin panel like any other image.

Images are stored on disk under `UPLOADS_DIR` (default: `./uploads`, relative to where the app is started) and served from `/uploads/products/…`.

> **Production:** mount a persistent volume at `UPLOADS_DIR` (and include it in your backups). Container filesystems are wiped on redeploy, which would delete every product image.
