# Blockchain-Based Identity Verification System

A full-stack identity verification system using a custom Java blockchain, Spring Boot, React (Vite), and PostgreSQL.

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Frontend    | React 18 + Vite 5                   |
| Backend     | Spring Boot 3 (Java 17)             |
| Server      | Apache Tomcat 10 (embedded)         |
| Database    | PostgreSQL (managed via pgAdmin)    |
| Build Tool  | Maven (backend) / npm (frontend)    |
| Security    | JWT, BCrypt, SHA-256, RSA, AES      |

---

## Project Structure

```
blockchain-identity-system/
├── backend/                  # Spring Boot Maven project
│   └── src/main/java/com/blockchain/identity/
│       ├── config/           # Security, startup config
│       ├── controller/       # REST controllers
│       ├── dto/              # Request/response DTOs
│       ├── exception/        # Global error handler
│       ├── model/            # JPA entities
│       ├── repository/       # Spring Data repositories
│       ├── security/         # JWT filter & util
│       └── service/          # Business logic + blockchain
├── frontend/                 # React + Vite project
│   ├── index.html            # Vite entry HTML
│   ├── vite.config.js        # Vite config with proxy
│   └── src/
│       ├── api/              # Axios API calls
│       ├── components/       # Navbar, ProtectedRoute
│       ├── context/          # AuthContext
│       ├── pages/            # All page components
│       ├── styles/           # Global CSS
│       └── utils/            # Validation helpers
└── database/
    └── schema.sql            # PostgreSQL schema + seed data
```

---

## Setup & Run

### 1. Database (pgAdmin)

1. Open pgAdmin and create a database: `blockchain_identity_db`
2. Open the Query Tool and run `database/schema.sql`
3. Default credentials seeded:
   - Admin: `admin@blockchainid.com` / `Admin@1234`
   - Authority: `authority@blockchainid.com` / `Admin@1234`

### 2. Backend (Spring Boot + Tomcat 10)

```bash
cd backend

# Update DB credentials in src/main/resources/application.properties
# spring.datasource.password=your_password_here

mvn clean install
mvn spring-boot:run
# Runs on http://localhost:8080/api
```

### 3. Frontend (React + Vite)

```bash
cd frontend
npm install
npm run dev
# Runs on http://localhost:3000
# /api requests are proxied to http://localhost:8080/api
```

For production build:
```bash
npm run build   # outputs to frontend/dist/
```

---

## Default Accounts

| Role      | Email                          | Password     |
|-----------|--------------------------------|--------------|
| Admin     | admin@blockchainid.com         | Admin@1234   |
| Authority | authority@blockchainid.com     | Admin@1234   |

---

## Key Features

- Custom Java blockchain with SHA-256 hashing and proof-of-work
- JWT-based authentication with role-based access (USER / AUTHORITY / ADMIN)
- Credential issuance recorded immutably on-chain
- Public credential verification by hash (no login required)
- Full audit trail for all identity events
- Admin panel: user approval, credential issuance, chain validation
