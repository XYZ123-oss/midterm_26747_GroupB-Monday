# TalentTrack - Project Management System

A premium project management system built with Spring Boot and React, designed to meet specific business requirements including role-based access, 2FA, and hierarchical location management.

---

## 📂 Project Structure & Feature Mapping

Here is a detailed guide on where each requirement is implemented and how to modify it.

### 1. Dashboard with Business Information Summary
**Requirement**: Display a summary of business info (projects, tasks, users).
- **Frontend**: `frontend/src/pages/Dashboard.jsx`
  - **Logic**: Checks `user.role`. If `ADMIN` or `MANAGER`, fetches global stats. If `USER`, fetches personal stats.
  - **To Change**: Edit the `StatCard` component or the `fetchDashboardData` function to add/remove metrics.
- **Backend**: `src/main/java/.../controller/DashboardController.java`
  - **Logic**: `getStats()` aggregates counts from repositories.
  - **To Change**: Add new fields to `DashboardStatsDto.java` and populate them in the controller.

### 2. Pagination in Table Data
**Requirement**: Use pagination when displaying table data.
- **Frontend**: `frontend/src/components/DataTable.jsx`
  - **Logic**: A reusable component that handles page navigation and "rows per page".
  - **To Change**: Modify `itemsPerPage` default or the pagination UI layout in `DataTable.jsx`.
- **Backend**: All Controllers (e.g., `ProjectController.java`)
  - **Logic**: Endpoints accept `Pageable` (e.g., `?page=0&size=10`).
  - **To Change**: Update repository methods to return `Page<T>` if creating custom queries.

### 3. Reset Password using Email
**Requirement**: Allow users to reset their password via email link/token.
- **Frontend**: 
  - `frontend/src/pages/ForgotPassword.jsx`: Request reset link.
  - `frontend/src/pages/ResetPassword.jsx`: Enter new password.
- **Backend**: `src/main/java/.../controller/AuthController.java`
  - **Logic**: `forgotPassword` generates a token; `resetPassword` validates it and updates the DB.
  - **Service**: `src/main/java/.../service/EmailService.java` handles sending the actual email.
  - **To Change**: Customize the email template in `EmailService` or token expiry in `AuthService`.

### 4. Two-Factor Authentication (2FA) & Google Auth
**Requirement**: Secure login using 2FA and Google Sign-In.
- **Frontend**: 
  - `frontend/src/pages/Login.jsx`: Handles initial login and Google OAuth.
  - `frontend/src/pages/Verify2FA.jsx`: Input for the 6-digit code.
  - `frontend/src/pages/Settings.jsx`: Toggle 2FA on/off.
- **Backend**: `src/main/java/.../controller/AuthController.java`
  - **Logic**: `login` returns `requiresTwoFactor: true` if enabled. `verifyTwoFactor` completes the login.
  - **To Change**: Modify `TwoFactorService` to change code length or validity period.

### 5. Global Search
**Requirement**: Search across the entire system (Projects, Tasks, Users).
- **Frontend**: `frontend/src/components/GlobalSearch.jsx`
  - **Logic**: Triggered by `Ctrl + K` or clicking the search icon.
  - **To Change**: Update `SearchResults.jsx` to change how results are displayed.
- **Backend**: `src/main/java/.../controller/SearchController.java`
  - **Logic**: `search(@RequestParam String query)` queries multiple repositories.
  - **To Change**: Add new entities to `SearchService.java` to include them in global search.

### 6. Search in Table List (Column Filtering)
**Requirement**: Filter table rows by any column value.
- **Frontend**: `frontend/src/components/DataTable.jsx`
  - **Logic**: The "Search..." input filters the `data` array based on row values.
  - **To Change**: Modify the `filteredData` logic in `DataTable.jsx` to exclude certain columns or use fuzzy search.

### 7. Role-Based Authentication
**Requirement**: Admin, Manager, and User roles with different access levels.
- **Frontend**: 
  - `frontend/src/App.jsx`: `ProtectedRoute` checks `allowedRoles`.
  - `frontend/src/components/Sidebar.jsx`: Hides menu items based on role.
- **Backend**: `src/main/java/.../config/SecurityConfig.java`
  - **Logic**: Defines URL access rules (e.g., `.requestMatchers("/api/admin/**").hasRole("ADMIN")`).
  - **To Change**: Update `SecurityConfig` to change API permissions or `User.java` to add new roles.

### 8. Location Hierarchy (One Entity)
**Requirement**: Single `Location` entity for Province → District → Sector → Cell → Village.
- **Frontend**: `frontend/src/components/LocationSelector.jsx`
  - **Logic**: Cascading dropdowns that load children dynamically.
  - **To Change**: Update `LocationSelector` to change the UI or `Users.jsx`/`Projects.jsx` to change how it's used.
- **Backend**: `src/main/java/.../model/Location.java`
  - **Logic**: Self-referencing `parent` field and `level` Enum.
  - **To Change**: Update `LocationRepository` or `RwandaLocationLoader` to modify data structure or seeding.

---

## 🚀 Getting Started

### Backend
1. Update `src/main/resources/application.properties` with your database credentials.
2. Run the application:
   ```bash
   ./mvnw spring-boot:run
   ```

### Frontend
1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
