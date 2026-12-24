# SpendWise – Software Requirements Specification (SRS)

**Project:** SpendWise – Personal Expense Management System  
**Version:** 1.0  
**Technology:** MERN Stack  
**Development timeline:** 72 hours  
**Project type:** Full-stack web application  
**Currency:** Indian Rupee (INR)

---

## 1. Introduction

### 1.1 Purpose

The purpose of SpendWise is to develop a web-based personal expense management application that enables individuals to record, organize, monitor and analyse their daily expenditures.

The application will provide a centralized platform for managing expense records, tracking monthly spending and monitoring budgets.

### 1.2 Problem Statement

Individuals often struggle to monitor their daily expenses because transactions are recorded across different platforms or are not recorded consistently. This makes it difficult to understand spending patterns, calculate monthly expenditure and maintain budget discipline.

SpendWise addresses this problem by providing a centralized expense management platform with transaction tracking, category-wise analysis, monthly spending summaries and budget monitoring.

### 1.3 Project Objectives

1. Develop a functional expense management application using the MERN stack.
2. Implement secure user registration and authentication.
3. Enable users to create, view, update and delete expense records.
4. Store user and expense information in MongoDB.
5. Provide a dashboard with dynamically calculated spending statistics.
6. Implement transaction search, filtering and sorting.
7. Allow users to set and monitor monthly budgets.
8. Implement input validation and appropriate error handling.
9. Test major application workflows and database operations.
10. Demonstrate selective AI-assisted development using Code0.

---

## 2. Scope of the Project

### 2.1 In Scope

The application will include:

- User registration and login.
- Secure authentication.
- Expense management (CRUD).
- Expense categorization.
- Dashboard and spending analytics.
- Search, filtering and sorting.
- Monthly budget management.
- Budget progress monitoring.
- Data validation and error handling.
- Responsive user interface.

### 2.2 Out of Scope

The following features will not be implemented in the initial version:

- Bank account integration.
- Automatic transaction imports.
- Payment gateway integration.
- Financial institution connectivity.
- AI-based financial recommendations.
- Investment and savings management.
- Recurring transaction automation.
- Multiple currency conversion.
- Complex financial forecasting.
- Multiple user roles and administrative dashboards.

---

## 3. User Requirements

### 3.1 Target User

Individual users who want to manage and monitor their personal expenses.

### 3.2 User Capabilities

A registered user should be able to:

- Create an account.
- Log into the application.
- Access a personal dashboard.
- Add expense transactions.
- View all personal transactions.
- Edit and delete expenses.
- Search and filter transactions.
- View spending statistics.
- Set a monthly budget.
- Monitor remaining budget.
- Log out securely.

### 3.3 User Stories

| ID | User story |
|---|---|
| US01 | As a user, I want to register so that I can create a personal account. |
| US02 | As a user, I want to log in so that I can access my expense records. |
| US03 | As a user, I want to add expenses so that I can maintain transaction records. |
| US04 | As a user, I want to edit expenses so that I can correct inaccurate information. |
| US05 | As a user, I want to delete expenses so that I can remove unwanted records. |
| US06 | As a user, I want to view my transactions so that I can monitor my spending history. |
| US07 | As a user, I want to filter expenses so that I can find specific transactions. |
| US08 | As a user, I want to view analytics so that I can understand my spending patterns. |
| US09 | As a user, I want to set a monthly budget so that I can monitor my expenditure. |
| US10 | As a user, I want to view my remaining budget so that I know how much I can still spend. |

---

## 4. Functional Requirements

### FR01 – User Authentication

- The system shall allow users to register using their name, email and password.
- The system shall validate registration details.
- The system shall prevent duplicate email registration.
- The system shall hash passwords before storing them.
- The system shall authenticate users during login.
- The system shall protect private application routes.
- The system shall provide logout functionality.

### FR02 – Expense Management

The system shall support:

- Adding a new expense.
- Viewing all personal expenses.
- Viewing individual expense details.
- Updating existing expenses.
- Deleting existing expenses.

Each expense shall contain:

- Expense title.
- Amount.
- Category.
- Payment method.
- Transaction date.
- Optional description.

### FR03 – Expense Categories

The system shall support the following predefined categories:

1. Food & Groceries
2. Transportation
3. Shopping
4. Education
5. Entertainment
6. Healthcare
7. Bills & Utilities
8. Other

Users will select a category when creating an expense.

### FR04 – Dashboard and Analytics

The dashboard shall display:

- Total expenses for the selected month.
- Today's expenses.
- Number of transactions.
- Monthly budget.
- Remaining budget.
- Category-wise spending.
- Monthly expenditure trends.
- Recent transactions.

All statistics must be calculated using actual database records.

### FR05 – Search and Filtering

The system shall support:

- Searching by expense title.
- Filtering by category.
- Filtering by payment method.
- Filtering by date range.
- Sorting by transaction date.
- Filtering by amount range where feasible.

### FR06 – Budget Management

- Users shall be able to set a monthly budget.
- Users shall be able to update their monthly budget.
- The system shall calculate total monthly expenditure.
- The system shall calculate remaining budget.
- The system shall display budget utilization.
- The system shall display an in-app warning when spending reaches 80% of the budget.
- The system shall indicate when the budget is exceeded.

### FR07 – Data Privacy

- Each expense shall be associated with its owner.
- Users shall only access their own expense records.
- Users shall only manage their own budgets.
- The backend shall verify ownership before updating or deleting records.

---

## 5. Non-Functional Requirements

| ID | Requirement | Description |
|---|---|---|
| NFR01 | Usability | The application should be easy to understand and navigate. |
| NFR02 | Security | Passwords must be hashed and protected APIs must require authentication. |
| NFR03 | Privacy | Users must not access other users' records. |
| NFR04 | Performance | Database queries should be efficient for the expected small application workload. |
| NFR05 | Maintainability | Code must follow a modular project architecture. |
| NFR06 | Reliability | The application should handle common failures appropriately. |
| NFR07 | Responsiveness | The interface should work on desktop and mobile screens. |
| NFR08 | Data integrity | Invalid expense amounts and incomplete records must be rejected. |

---

## 6. Technology Requirements

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router DOM
- Recharts
- Lucide React

### Backend
- Node.js
- Express.js
- Mongoose
- JWT
- bcryptjs
- express-validator
- dotenv
- cors

### Database
- MongoDB Atlas

### Development Tools
- Visual Studio Code
- Code0 VS Code Extension
- GitHub Copilot Chat
- Postman
- Git and GitHub

### Deployment
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database

---

## 7. Database Requirements

The application will initially use three MongoDB collections.

### 7.1 Users

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Unique user ID |
| name | String | User's name |
| email | String | Unique email address |
| password | String | Hashed password |
| createdAt | Date | Account creation date |

### 7.2 Expenses

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Unique expense ID |
| userId | ObjectId | Reference to user |
| title | String | Expense name |
| amountPaise | Number | Expense amount in paise |
| category | String | Expense category |
| paymentMethod | String | Payment method |
| date | Date | Transaction date |
| description | String | Optional description |
| createdAt | Date | Record creation date |
| updatedAt | Date | Last modification date |

### 7.3 Budgets

| Field | Type | Description |
|---|---|---|
| _id | ObjectId | Unique budget ID |
| userId | ObjectId | Reference to user |
| month | Number | Budget month |
| year | Number | Budget year |
| amountPaise | Number | Monthly budget in paise |
| createdAt | Date | Record creation date |
| updatedAt | Date | Last modification date |

A unique compound index shall be created on userId, month and year in the Budgets collection.

All monetary values will be stored as integer paise to avoid floating-point calculation errors. The user interface will display amounts in INR.

---

## 8. API Requirements

### Authentication

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Authenticate user |
| GET | /api/auth/me | Retrieve authenticated user |

### Expenses

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/expenses | Create expense |
| GET | /api/expenses | Retrieve expenses |
| GET | /api/expenses/:id | Retrieve one expense |
| PUT | /api/expenses/:id | Update expense |
| DELETE | /api/expenses/:id | Delete expense |

### Dashboard

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/dashboard/summary | Retrieve spending summary |
| GET | /api/dashboard/categories | Retrieve category statistics |
| GET | /api/dashboard/monthly | Retrieve monthly spending trends |

### Budget

| Method | Endpoint | Purpose |
|---|---|---|
| PUT | /api/budgets/:year/:month | Create or update monthly budget |
| GET | /api/budgets/current | Retrieve current monthly budget |

All private endpoints shall require authentication.

---

## 9. Validation and Error Handling

The system shall validate:

- Required fields.
- Email format.
- Password requirements.
- Positive expense amounts.
- Valid expense categories.
- Valid payment methods.
- Transaction dates.
- Monthly budget values.
- Duplicate user registration.
- Duplicate monthly budget records.

Expected HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Invalid input |
| 401 | Authentication required or invalid credentials |
| 404 | Resource not found |
| 409 | Duplicate resource |
| 500 | Internal server error |

Error responses shall provide understandable messages without exposing passwords, tokens, database credentials or internal stack traces.

---

## 10. Testing Requirements

The following workflows must be tested:

1. User registration and duplicate registration.
2. User login with valid and invalid credentials.
3. Expense creation.
4. Expense retrieval.
5. Expense modification.
6. Expense deletion.
7. Expense validation.
8. User-specific data access.
9. Dashboard calculations.
10. Category filtering and date filtering.
11. Monthly budget creation and updating.
12. Budget calculations and warning thresholds.
13. Unauthorized API requests.
14. Database connection and error handling.

Testing shall be performed using Postman and the browser.

Actual results and known limitations shall be documented.

---

## 11. AI-Assisted Development Requirements

The project shall use the Code0 VS Code Extension during development.

Planned development activities:

1. Project architecture review.
2. MongoDB schema review.
3. Selected backend API development or review.
4. React component review.
5. Debugging and testing assistance.

For each activity, the development documentation shall contain:

- Task performed.
- Prompt or interaction with Code0.
- Assistance provided.
- Independent verification.
- Final outcome.

GitHub Copilot Chat may also be used for general development assistance. Code0 activities must be recorded separately and must reflect actual usage.

---

## 12. GitHub Submission Requirements

The repository shall be public and contain:

- Project README.
- Frontend source code.
- Backend source code.
- Application screenshots.
- System architecture diagram.
- Application workflow diagram.
- Database design.
- Code0 development activity documentation.
- Testing information.
- Setup instructions.
- Environment variable instructions.
- Deployment links.
- Known limitations.

Environment files containing credentials shall not be committed.

---

## 13. Project Limitations

The initial version will have the following limitations:

- Expenses are entered manually.
- No automatic bank transaction synchronization.
- No payment gateway integration.
- No financial advice or investment recommendations.
- Only INR is supported.
- Budget monitoring is based on manually recorded expenses.
- No recurring expense automation.

These limitations are acceptable for the intended assignment scope.

---

## 14. Acceptance Criteria

The project will be considered complete when:

1. A user can register and log in.
2. A user can add, view, edit and delete expenses.
3. Expense records persist in MongoDB.
4. Each user can access only their own records.
5. Dashboard statistics reflect actual expense records.
6. Search and filtering work correctly.
7. Monthly budgets can be created and monitored.
8. Invalid inputs are handled appropriately.
9. Major application workflows have been tested.
10. The public GitHub repository contains the required documentation.
11. Three to five genuine Code0 development activities are documented.
12. The deployed application is accessible and functional, or any deployment limitation is documented.

---

## 15. Project Completion Goal

SpendWise will be delivered as a small, functional and maintainable MERN-stack application demonstrating frontend development, backend API development, MongoDB integration, authentication, CRUD functionality, validation, testing and responsible AI-assisted development.

**End of Software Requirements Specification – Version 1.0**