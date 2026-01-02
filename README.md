# Asset Tracking System – Backend API

A production-ready backend API for managing organizational asset loans with strict state enforcement, role-based authorization, and query-based overdue detection.

This project is intentionally backend-focused and demonstrates system design, domain modeling, and business rule enforcement beyond basic CRUD.

---

## Overview

The system manages physical assets through a controlled lifecycle:

Request → Approve / Deny → Active → Return

Key goals:
- Enforce valid state transitions
- Prevent inconsistent asset/loan states
- Keep derived conditions (such as overdue) out of persistent state
- Centralize business logic in the service layer

---

## Core Features

### Loan Lifecycle
- Request asset loans
- Approve or deny loan requests
- Activate loans and mark assets as unavailable
- Return assets and restore availability

### Authorization
- Role-based access control enforced in services
- Roles:
  - STAFF: request loans
  - TECHNICIAN / ADMIN: approve, deny, return loans

### State Management
- Explicit enums for LoanStatus and AssetStatus
- Guards prevent invalid transitions (e.g. double approval, invalid returns)

### Overdue Detection
- Overdue loans are detected via queries
- No overdue status stored in the database
- Logic based on dueDate and current time

### Data Consistency
- Prisma transactions ensure atomic updates
- Prevents partial or inconsistent writes

---

## Tech Stack

- Node.js
- Express.js
- Prisma ORM (v6)
- SQLite

---

## Architecture

Routes → Controllers → Services → Prisma Client → Database

- Controllers: HTTP request/response handling
- Services: business rules, authorization, state enforcement
- Prisma: database access and transactions

---

## Database Models

### User
- Roles: ADMIN, TECHNICIAN, STAFF

### Asset
- States:
  - READY
  - LOANED
  - IN_REPAIR
  - RETIRED

### Loan
- States:
  - REQUESTED
  - DENIED
  - ACTIVE
  - RETURNED
- Tracks borrower, approver/denier, asset, due dates, and return timestamps

---

## API Endpoints (Summary)

### Loans
- POST /loans/request
- POST /loans/approve
- POST /loans/deny
- POST /loans/return

### Overdue
- GET /overdue
- GET /overdue/count
- GET /overdue/check/:loanId
- GET /overdue/borrower/:borrowerId

---

## Setup

Requirements:
- Node.js v22+
- npm

Install and run:

npm install
npx prisma generate
npx prisma db push
npx prisma db seed
node src/app.js

Server runs on http://localhost:3000

---

## Project Structure

asset-tracking-system/
├── prisma/
│   ├── schema.prisma
│   ├── client.js
│   └── seed.js
├── src/
│   ├── app.js
│   ├── controllers/
│   ├── services/
│   └── routes/
├── package.json
└── README.md

---

## Design Decisions

- Overdue is derived, not stored
- Authorization enforced in service layer
- Minimal enums to avoid invalid states
- Feature scope intentionally limited to core lifecycle

---

## Out of Scope (By Design)

- Authentication (JWT)
- Frontend / UI
- Email or notification systems
- Asset repair workflows
- Reporting dashboards

---

## Status

v1.0.0 – Backend prototype complete and feature-frozen
