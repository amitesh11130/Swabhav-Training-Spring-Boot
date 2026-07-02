# Department Expense Approval System

A full-stack web application for submitting, reviewing, and approving employee expense claims against department budgets. Built with Spring Boot on the backend and React with Redux Toolkit on the frontend.

---

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Database Schema](#database-schema)
- [Backend Setup](#backend-setup)
- [Frontend Setup](#frontend-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Frontend Screens](#frontend-screens)
- [Key Business Rules](#key-business-rules)
- [Error Handling](#error-handling)
- [Architecture Notes](#architecture-notes)
- [Known Limitations & Future Improvements](#known-limitations--future-improvements)

---

## Overview

The system supports two personas:

- **Employees** submit expense claims with a category, amount, date, and description.
- **Finance Managers** review submitted claims, approve or reject them with a remark, and manage monthly department budgets.

When a manager approves a claim, the system checks whether the approval would exceed the department's defined budget for that month and year. If it would, the approval is blocked with a descriptive error. A monthly finance summary dashboard shows budget utilization, total approved/pending expenses, and claim counts by status.

---

## Tech Stack

| Layer      | Technology                                      |
|------------|-------------------------------------------------|
| Backend    | Java 17, Spring Boot 3, Spring Data JPA         |
| Database   | MySQL 8                                         |
| Frontend   | React 18, Redux Toolkit, RTK Query              |
| Build Tool | Maven (backend), Create React App (frontend)    |

No authentication or JWT is required. All endpoints are publicly accessible.

---

## Project Structure

### Backend

```
src/main/java/com/expenseapp/
├── entity/
│   ├── ExpenseClaim.java          # JPA entity for expense claims
│   ├── DepartmentBudget.java      # JPA entity for department budgets
│   └── ClaimStatus.java           # Enum: PENDING, APPROVED, REJECTED
├── repository/
│   ├── ExpenseClaimRepository.java
│   └── DepartmentBudgetRepository.java
├── service/
│   ├── ExpenseClaimService.java   # Core business logic
│   └── DepartmentBudgetService.java
├── controller/
│   ├── ExpenseClaimController.java
│   ├── DepartmentBudgetController.java
│   └── FinanceSummaryController.java
├── dto/
│   ├── MonthlySummaryDTO.java
│   ├── ReviewRequest.java
│   └── ErrorResponse.java
└── exception/
    ├── ResourceNotFoundException.java
    ├── BudgetExceededException.java
    ├── InvalidClaimStateException.java
    └── GlobalExceptionHandler.java
```

### Frontend

```
src/
├── App.jsx                        # Root component with tab navigation
├── index.js                       # Entry point with Redux Provider
├── index.css                      # Global styles and utility classes
├── api/
│   ├── apiSlice.js                # RTK Query endpoints for all API calls
│   └── errorUtils.js              # Extracts messages from RTK Query errors
├── app/
│   └── store.js                   # Redux store configuration
├── components/
│   ├── AsyncStateView.jsx         # Shared loading / error / not-found wrapper
│   ├── StatusBadge.jsx            # Coloured claim status pill
│   ├── Toast.jsx                  # Auto-dismissing global notification
│   └── constants.js               # Shared enums, formatters (formatCurrency)
└── features/
    ├── ui/
    │   └── uiSlice.js             # UI state: review modal, toasts, detail navigation
    ├── claims/
    │   ├── ClaimForm.jsx          # Expense submission form
    │   ├── ClaimList.jsx          # Filterable claims table (pending / decided)
    │   ├── ClaimDetails.jsx       # Single claim detail view
    │   └── ReviewModal.jsx        # Approve / reject modal with remark input
    ├── budgets/
    │   ├── BudgetManager.jsx      # Create and list department budgets
    │   └── BudgetDetails.jsx      # Single budget detail view
    └── summary/
        └── SummaryDashboard.jsx   # Monthly finance summary dashboard
```

---

## Database Schema

### `expense_claim`

| Column             | Type          | Notes                                      |
|--------------------|---------------|--------------------------------------------|
| `id`               | BIGINT PK     | Auto-increment                             |
| `employee_name`    | VARCHAR(100)  | Required                                   |
| `department`       | VARCHAR(100)  | Required                                   |
| `expense_category` | VARCHAR(50)   | Required                                   |
| `amount`           | DECIMAL(15,2) | Must be > 0                                |
| `expense_date`     | DATE          | Cannot be in the future                    |
| `description`      | VARCHAR(500)  | Optional                                   |
| `claim_status`     | VARCHAR(20)   | `PENDING` / `APPROVED` / `REJECTED`        |
| `review_remark`    | VARCHAR(500)  | Set by Finance Manager on approve / reject |
| `created_at`       | TIMESTAMP     | Set by MySQL default                       |
| `updated_at`       | TIMESTAMP     | Updated by MySQL on change                 |

### `department_budget`

| Column            | Type           | Notes                                      |
|-------------------|----------------|--------------------------------------------|
| `id`              | BIGINT PK      | Auto-increment                             |
| `department_name` | VARCHAR(100)   | Required                                   |
| `budget_month`    | INT            | 1–12                                       |
| `budget_year`     | INT            | ≥ 2000                                     |
| `budget_amount`   | DECIMAL(15,2)  | Must be > 0                                |
| `created_at`      | TIMESTAMP      | Set by MySQL default                       |
| `updated_at`      | TIMESTAMP      | Updated by MySQL on change                 |

A **unique constraint** (`uq_dept_month_year`) on `(department_name, budget_month, budget_year)` prevents duplicate budget entries at the database level.

### Indexes

```sql
CREATE INDEX idx_expense_department ON expense_claim(department);
CREATE INDEX idx_expense_status     ON expense_claim(claim_status);
CREATE INDEX idx_expense_date       ON expense_claim(expense_date);
CREATE INDEX idx_budget_dept        ON department_budget(department_name);
```

---

## Backend Setup

### Prerequisites

- Java 17+
- Maven 3.8+
- MySQL 8

### Steps

**1. Create the database:**

```sql
CREATE DATABASE IF NOT EXISTS expense_approval_system;
```

Then run the full schema SQL script (provided separately) to create the two tables and indexes.

**2. Configure `application.properties`:**

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/expense_approval_system
spring.datasource.username=your_mysql_user
spring.datasource.password=your_mysql_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.MySQL8Dialect
```

**3. Add Maven dependencies** to `pom.xml`:

```xml
<dependencies>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
        <groupId>com.mysql</groupId>
        <artifactId>mysql-connector-j</artifactId>
        <scope>runtime</scope>
    </dependency>
</dependencies>
```

**4. Run the application:**

```bash
mvn spring-boot:run
```

The backend starts on `http://localhost:8080`.

---

## Frontend Setup

### Prerequisites

- Node.js 18+
- npm 9+

### Steps

**1. Install dependencies:**

```bash
cd frontend
npm install
```

**2. Configure environment:**

```bash
cp .env.example .env
```

Edit `.env` if your backend runs on a different host or port:

```
REACT_APP_API_BASE_URL=http://localhost:8080/api
```

**3. Start the development server:**

```bash
npm start
```

The app opens at `http://localhost:3000`.

**4. Production build:**

```bash
npm run build
```

---

## Environment Variables

| Variable                   | Default                        | Description                      |
|----------------------------|--------------------------------|----------------------------------|
| `REACT_APP_API_BASE_URL`   | `http://localhost:8080/api`    | Base URL of the Spring Boot API  |

---

## API Reference

### Expense Claims

| Method | Endpoint                    | Description                                | Success | Error Codes          |
|--------|-----------------------------|--------------------------------------------|---------|----------------------|
| POST   | `/api/claims`               | Submit a new expense claim                 | 201     | 400                  |
| GET    | `/api/claims`               | List / filter claims (see params below)    | 200     | —                    |
| GET    | `/api/claims/{id}`          | Get a single claim by ID                   | 200     | 404                  |
| PUT    | `/api/claims/{id}/approve`  | Approve a pending claim                    | 200     | 404, 409, 422        |
| PUT    | `/api/claims/{id}/reject`   | Reject a pending claim                     | 200     | 404, 409             |

**GET `/api/claims` — Optional query parameters:**

| Parameter    | Type    | Description                                 |
|--------------|---------|---------------------------------------------|
| `department` | String  | Filter by department name                   |
| `month`      | Integer | Filter by expense month (1–12)              |
| `year`       | Integer | Filter by expense year                      |
| `status`     | String  | `PENDING`, `APPROVED`, or `REJECTED`        |
| `category`   | String  | Expense category (e.g. `TRAVEL`, `MEALS`)   |

**PUT `/api/claims/{id}/approve` and `/reject` — Request body:**

```json
{
  "reviewRemark": "Approved as per company policy."
}
```

`reviewRemark` is optional for approvals, recommended for rejections.

---

### Department Budgets

| Method | Endpoint              | Description                    | Success | Error Codes  |
|--------|-----------------------|--------------------------------|---------|--------------|
| POST   | `/api/budgets`        | Create a monthly budget        | 201     | 400, 409     |
| GET    | `/api/budgets`        | List all budgets               | 200     | —            |
| GET    | `/api/budgets/{id}`   | Get a single budget by ID      | 200     | 404          |

**POST `/api/budgets` — Request body:**

```json
{
  "departmentName": "Engineering",
  "budgetMonth": 7,
  "budgetYear": 2026,
  "budgetAmount": 50000.00
}
```

A `409 Conflict` is returned if a budget already exists for the same department, month, and year.

---

### Finance Summary

| Method | Endpoint        | Description                           | Success | Error Codes |
|--------|-----------------|---------------------------------------|---------|-------------|
| GET    | `/api/summary`  | Get monthly summary for a department  | 200     | 404         |

**Query parameters (all required):**

| Parameter    | Type    | Description              |
|--------------|---------|--------------------------|
| `department` | String  | Department name          |
| `month`      | Integer | Month number (1–12)      |
| `year`       | Integer | Year                     |

**Response:**

```json
{
  "department": "Engineering",
  "month": 7,
  "year": 2026,
  "budgetAmount": 50000.00,
  "totalApprovedExpense": 18500.00,
  "totalPendingExpense": 4200.00,
  "remainingBudget": 31500.00,
  "pendingCount": 3,
  "approvedCount": 7,
  "rejectedCount": 2
}
```

---

### Error Response Shape

All error responses follow the same structure:

```json
{
  "timestamp": "2026-07-01T10:30:00",
  "status": 422,
  "error": "Budget Exceeded",
  "message": "Approving this claim would exceed the Engineering budget for 7/2026...",
  "validationErrors": null
}
```

For `400 Validation Failed`, `validationErrors` is a map of field names to error messages:

```json
{
  "validationErrors": {
    "amount": "Amount must be greater than 0",
    "expenseDate": "Expense date is required"
  }
}
```

---

## Frontend Screens

### 1. Submit Claim (`/` → Submit Claim tab)

A form for employees to submit a new expense. Fields: Employee Name, Department, Expense Category (dropdown), Amount, Expense Date, Description. Client-side validation runs before submission; server-side validation errors are displayed per-field. On success, the form resets and a success toast is shown.

### 2. Review Claims (Review Claims tab)

A filterable table of all claims. Filters: Department, Month, Year, Status, Category — all optional and combinable. Claims are visually separated into two sections:

- **Pending Claims** — highlighted with a yellow left border; shows Approve and Reject action buttons per row.
- **Approved & Rejected Claims** — standard appearance; action buttons are not shown.

Clicking an employee name opens the Claim Detail view.

### 3. Claim Detail View

Displays all fields of a single claim fetched from `GET /api/claims/{id}`. Shows loading, not-found (404), and error states distinctly. If the claim is still pending, Approve and Reject buttons are shown, opening the Review Modal.

### 4. Review Modal

A modal overlay for Finance Managers to approve or reject a claim. Includes a text area for a review remark (optional for approvals, recommended for rejections). Budget-exceeded errors from the backend are surfaced as a toast without closing the modal.

### 5. Department Budgets (Department Budgets tab)

An inline form to create a new monthly budget (Department, Month, Year, Amount) alongside a table of all existing budgets. Duplicate budget conflicts return a descriptive error toast. Clicking a department name opens the Budget Detail view.

### 6. Budget Detail View

Displays a single budget fetched from `GET /api/budgets/{id}`. Handles loading, 404, and error states with the shared `AsyncStateView` component.

### 7. Finance Summary (Finance Summary tab)

A dashboard of eight metric cards for a selected department and month/year. Metrics: Monthly Budget, Approved Expense, Pending Expense, Remaining Budget, Pending Count, Approved Count, Rejected Count, and Budget Utilization %. The remaining budget card highlights in red when negative (over budget).

---

## Key Business Rules

**Claim approval:**
- Only `PENDING` claims can be approved or rejected. Attempting to change the status of an `APPROVED` or `REJECTED` claim returns `409 Conflict`.
- Before approving, the system sums all currently `APPROVED` claims for the same department, month, and year. If adding the new claim's amount would exceed the defined budget, the approval is blocked with `422 Unprocessable Entity`.
- `REJECTED` claims never count toward budget usage.

**Budget uniqueness:**
- Only one budget may be defined per department per month per year. This is enforced at both the database level (unique constraint) and the service layer.

**Claim status defaults:**
- New claims always start as `PENDING` regardless of what status is sent in the request body.

---

## Error Handling

### Backend

All exceptions are caught by `GlobalExceptionHandler` (`@RestControllerAdvice`):

| Exception                       | HTTP Status                  | When it occurs                                      |
|---------------------------------|------------------------------|-----------------------------------------------------|
| `ResourceNotFoundException`     | 404 Not Found                | Entity not found by ID                              |
| `InvalidClaimStateException`    | 409 Conflict                 | Trying to approve/reject a non-pending claim        |
| `BudgetExceededException`       | 422 Unprocessable Entity     | Approval would exceed department monthly budget     |
| `IllegalStateException`         | 409 Conflict                 | Duplicate budget creation                           |
| `DataIntegrityViolationException`| 409 Conflict                | Database unique constraint violation                |
| `MethodArgumentNotValidException`| 400 Bad Request             | Bean Validation failure; includes per-field errors  |
| `Exception` (catch-all)         | 500 Internal Server Error    | Unexpected errors                                   |

### Frontend

- RTK Query errors are parsed by `errorUtils.js`, which extracts the backend's `message` or formats `validationErrors` into a readable string.
- `AsyncStateView` provides consistent loading spinners, 404 "Not Found" messages, and generic error cards with a retry/back button across all detail pages.
- A global `Toast` component (connected to `uiSlice`) auto-dismisses after 4 seconds and handles both success and error messages.

---

## Architecture Notes

**RTK Query cache strategy:** Each `GET /api/claims/{id}` response is cached under a `{ type: 'Claim', id }` tag. Approving or rejecting a claim invalidates both the list-level `'Claim'` tag and that specific claim's tag, so the list and the open detail page both refetch automatically.

**In-memory filtering:** `searchClaims` in `ExpenseClaimService` filters claims with Java Streams after a full table fetch. This is intentional for simplicity at moderate claim volumes. For high-volume production use, replace with a JPA `Specification` or `@Query` with dynamic predicates.

**Budget-check concurrency:** The `approveClaim` method re-queries approved totals fresh from the database inside a `@Transactional` method to avoid stale reads. For systems under high concurrent load, consider adding a `SELECT ... FOR UPDATE` pessimistic lock on the budget row.

**No routing:** Navigation between list and detail views is managed via `uiSlice` (`selectedClaimId` / `selectedBudgetId`) rather than `react-router-dom`. Tab switches clear the selection state so users always land on the list view. Adding URL-based routing is the recommended next step for shareable/bookmarkable deep links.

---

## Known Limitations & Future Improvements

- **No authentication.** Any user can submit, approve, or reject any claim. Adding Spring Security with role-based access (`ROLE_EMPLOYEE`, `ROLE_FINANCE_MANAGER`) and JWT is the most important production gap to close.
- **No pagination.** All claims are fetched in a single query. Add server-side pagination (`Pageable`) before the dataset grows large.
- **In-memory filtering** in `searchClaims` scans all rows. Replace with a JPA `Specification` for production.
- **No routing.** Add `react-router-dom` for bookmarkable detail URLs (`/claims/123`, `/budgets/456`).
- **No budget editing.** Budgets can only be created, not updated. Add a `PUT /api/budgets/{id}` endpoint and an edit form if budget revisions are needed.
- **No unit or integration tests.** Add JUnit 5 + Mockito service tests and `@SpringBootTest` controller tests on the backend; Jest + React Testing Library component tests on the frontend.
