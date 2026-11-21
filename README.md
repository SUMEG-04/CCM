# CCM (Common Component Management)

CCM (Common Component Management) is a centralized microfrontend remote and shared services platform. It provides reusable UI design system components, centralized authentication & route authorization, user session state, and backend identity management for consuming microfrontend host applications (such as `HealthChecker`).

---

## 🏛️ Architecture Overview

CCM functions as the **Remote (`MFCommon`)** in a Vite + React Module Federation microfrontend architecture:

- **Frontend (UI)**: Built with React 19, Vite, TypeScript, and `@module-federation/vite`. Serves federated components and shared contexts from `http://localhost:3000`.
- **Backend**: Spring Boot 3 REST API (`http://localhost:8080`) backed by Microsoft SQL Server (`ccm_db`) for authentication, user management, and JWT generation/validation.

```
                    ┌───────────────────────────────┐
                    │  HealthChecker (Host App)     │
                    │     http://localhost:5173     │
                    └───────────────┬───────────────┘
                                    │ consumes via
                                    │ Module Federation
                                    ▼
┌───────────────────────────────────────────────────────────────────┐
│ CCM (Common Component Management)                                 │
│                                                                   │
│  UI (Remote: MFCommon @ :3000)                                    │
│   ├── Design System: Button, Input, Container, NavItem, Footer    │
│   ├── Shell Layout: Layout, Header (with Profile, TZ & Logout)    │
│   ├── Auth Pages: Login, Register                                 │
│   └── Cross-MFE Auth: AuthContext, ProtectedRoute                 │
│                                                                   │
│  Backend (Spring Boot 3 @ :8080)                                  │
│   ├── Security: Spring Security 6 + JJWT Filter                   │
│   ├── Database: MS SQL Server (ccm_db)                            │
│   └── Endpoints: /api/auth/login, /api/auth/register, /api/auth/me│
└───────────────────────────────────────────────────────────────────┘
```

---

## 📦 Exposed Federated Modules (`MFCommon`)

Defined in `CCM/UI/remote.config.ts`, the following modules are exposed for host consumption:

| Module Expose Path | Local Source | Description |
| :--- | :--- | :--- |
| `MFCommon/Button` | `src/common/Button/Button.tsx` | Reusable button component with variant styling. |
| `MFCommon/Input` | `src/common/Input/CommonInput.tsx` | Standard input component with built-in labels and validation states. |
| `MFCommon/Container` | `src/common/Container/Container.tsx` | Responsive layout container with centered card wrappers. |
| `MFCommon/NavItem` | `src/common/NavItem/NavItem.tsx` | Accessible navigation link item. |
| `MFCommon/Header` | `src/common/Header/Header.tsx` | Application header featuring user avatar, full name, timezone, and profile dropdown popup. |
| `MFCommon/Footer` | `src/common/Footer/Footer.tsx` | Common application footer. |
| `MFCommon/Layout` | `src/common/Layout/Layout.tsx` | Shared root layout wrapped with `AuthProvider` for automatic auth context injection. |
| `MFCommon/Login` | `src/components/Login/Login.tsx` | Complete login form connected to RTK Query & backend auth endpoints. |
| `MFCommon/Register` | `src/components/Register/Register.tsx` | User registration form. |
| `MFCommon/AuthContext` | `src/context/AuthContext.tsx` | Core React Context managing `user`, `token`, and `logout()`. |
| `MFCommon/ProtectedRoute` | `src/common/ProtectedRoute/ProtectedRoute.tsx` | Route guard component that protects host routes and redirects unauthenticated users to `/login`. |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18.x
- **Java JDK** 17+
- **Maven** 3.8+
- **Microsoft SQL Server** (configured with database `ccm_db` on port 1433)

---

### 1. Setting Up & Running Backend

1. Navigate to the backend directory:
   ```bash
   cd CCM/Backend
   ```
2. Configure your database settings in `src/main/resources/application.properties` (or via environment variables):
   ```properties
   server.port=8080
   spring.datasource.url=jdbc:sqlserver://127.0.0.1:1433;databaseName=ccm_db;encrypt=true;trustServerCertificate=true;
   spring.datasource.username=<YOUR_DB_USERNAME>
   spring.datasource.password=<YOUR_DB_PASSWORD>
   ```
3. Build and launch the Spring Boot service:
   ```bash
   mvn clean spring-boot:run
   ```
   Backend will be running at `http://localhost:8080`.

---

### 2. Setting Up & Running Frontend (UI)

1. Navigate to the UI directory:
   ```bash
   cd CCM/UI
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The remote will be running at `http://localhost:3000` and exposing `http://localhost:3000/assets/remoteEntry.js`.

4. Build and lint check:
   ```bash
   npm run lint
   npm run build
   ```

---

## 🔐 Authentication & Cross-MFE State Sync

- **Token Storage**: JWT tokens and serialized user models (`username`, `firstName`, `lastName`, `email`, `role`) are stored in `localStorage` under `ccm_token` and `ccm_user`.
- **Cross-MFE Reactivity**: State synchronization between the host and remote components occurs automatically via:
  - Browser `storage` events (cross-tab / cross-frame).
  - Custom `ccm_auth_change` window events dispatched upon successful login and logout.
- **Route Guarding**: Hosts wrap protected routes in `<ProtectedRoute>`:
  ```tsx
  import { ProtectedRoute } from 'MFCommon/ProtectedRoute';

  <Route
    path="/"
    element={
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    }
  />
  ```

---

## 🛠️ Tech Stack

- **Frontend**: Vite, React 19, TypeScript, Redux Toolkit Query, Module Federation (`@module-federation/vite`), Oxlint.
- **Backend**: Java 17, Spring Boot 3.2.5, Spring Security 6, JJWT, Spring Data JPA, Hibernate, MS SQL Server JDBC Driver.
