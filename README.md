# Zurich Customer Billing Portal

A full-stack web application for Zurich Insurance customers to manage their insurance portfolio, purchase/renew coverage, and submit claims.

## Tech Stack

### Frontend
- **Next.js 15** (App Router) — React framework with server-side rendering
- **NextAuth.js v4** — Google OAuth2 authentication
- **Redux Toolkit** — Client-side state management
- **TypeScript**

### Backend
- **NestJS 10** — Node.js framework with decorators
- **TypeORM** — ORM for PostgreSQL
- **PostgreSQL** — Database (`customer_billing_portal`)
- **Swagger / OpenAPI** — Auto-generated API documentation
- **class-validator / class-transformer** — DTO validation
- **prom-client + @willsoto/nestjs-prometheus** — Metrics exposition at `/metrics`
- **TypeScript**, **ESLint**

### Monitoring
- **Prometheus** — Scrapes `/metrics` from NestJS every 10s
- **Grafana** — Pre-provisioned dashboard (request rate, latency p50/p95/p99, error rate, Node.js heap & CPU)

---

## Project Structure

```
zurich-assignment/
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   ├── customer/
│   │   │   ├── customer.module.ts
│   │   │   ├── customer.controller.ts
│   │   │   ├── customer.service.ts
│   │   │   ├── customer.entity.ts
│   │   │   ├── customer.controller.spec.ts
│   │   │   ├── customer.service.spec.ts
│   │   │   └── dto/
│   │   │       ├── create-customer.dto.ts
│   │   │       ├── update-customer.dto.ts
│   │   │       └── customer-response.dto.ts
│   │   └── middleware/
│   │       ├── role.middleware.ts
│   │       └── role.middleware.spec.ts
│   ├── Dockerfile
│   ├── .env.example
│   └── package.json
├── frontend/                 # Next.js App
│   ├── src/
│   │   ├── middleware.ts
│   │   ├── lib/auth.ts
│   │   ├── app/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx
│   │   │   ├── dashboard/page.tsx
│   │   │   ├── portfolio/page.tsx
│   │   │   ├── insurance/page.tsx
│   │   │   ├── claims/page.tsx
│   │   │   └── api/
│   │   │       ├── auth/[...nextauth]/route.ts
│   │   │       ├── customers/route.ts
│   │   │       ├── insurance/route.ts
│   │   │       └── claims/route.ts
│   │   ├── store/
│   │   │   ├── store.ts
│   │   │   └── slices/
│   │   │       ├── customerSlice.ts
│   │   │       └── claimsSlice.ts
│   │   └── components/
│   │       ├── Providers.tsx
│   │       ├── Navbar.tsx
│   │       ├── SignInButton.tsx
│   │       ├── InsuranceForm.tsx
│   │       └── ClaimsForm.tsx
│   ├── Dockerfile
│   ├── .env.local.example
│   └── package.json
├── monitoring/
│   ├── prometheus.yml            # Prometheus scrape config
│   └── grafana/
│       ├── provisioning/
│       │   ├── datasources/      # Auto-configures Prometheus datasource
│       │   └── dashboards/       # Auto-loads dashboard on startup
│       └── dashboards/
│           └── nestjs-api.json   # NestJS API performance dashboard
├── docker-compose.yml
└── README.md
```

---

## Prerequisites

- Node.js 20+
- Docker & Docker Compose (includes Prometheus + Grafana)
- A Google OAuth2 Client ID & Secret ([console.cloud.google.com](https://console.cloud.google.com))

---

## Environment Variables

### Backend — `backend/.env`
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=CUSTOMER_BILLING_PORTAL
PORT=3001
```

### Frontend — `frontend/.env.local`
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
GOOGLE_CLIENT_ID=<your-google-client-id>
GOOGLE_CLIENT_SECRET=<your-google-client-secret>
BACKEND_URL=http://localhost:3001
```

> **Google OAuth2 setup:** In Google Cloud Console, set the Authorized redirect URI to:
> `http://localhost:3000/api/auth/callback/google`

---

## Run with Docker (Recommended)

### 1. Set up Google OAuth credentials

Go to [console.cloud.google.com](https://console.cloud.google.com) → **APIs & Services** → **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**:

- Application type: **Web application**
- Authorized JavaScript origins: `http://localhost:3000`
- Authorized redirect URIs: `http://localhost:3000/api/auth/callback/google`

### 2. Create your `.env` file

```bash
cp .env.example .env
```

Edit `.env` and fill in your credentials:

```env
NEXTAUTH_SECRET=any-random-string-at-least-32-chars
GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-client-secret
```

### 3. Build and start all services

```bash
docker compose up --build
```

# Services:
#   Frontend    → http://localhost:3000
#   Backend     → http://localhost:3001
#   Swagger     → http://localhost:3001/api
#   Postgres    → localhost:5432
#   Prometheus  → http://localhost:9090
#   Grafana     → http://localhost:3003  (admin / admin)
```

> **Grafana**: Login with `admin` / `admin` → Dashboards → Zurich → **Zurich Backend API Performance**
> Dashboard auto-provisions on first startup. No manual setup needed.
> 
> **Note:** Metrics will be empty until you generate API traffic. Use the commands in the [Generating Metrics Data for Grafana](#generating-metrics-data-for-grafana) section to populate the dashboard with live data.

### Managing Services

**View all running containers:**
```bash
docker compose ps
```

**Stop all services (keeps data):**
```bash
docker compose stop
```

**Restart all services:**
```bash
docker compose restart
```

**Stop and remove all containers (clears data):**
```bash
docker compose down
```

**Rebuild specific service (e.g., backend after code changes):**
```bash
docker compose up -d --build backend
```

**View logs from a service:**
```bash
docker compose logs -f backend    # Follow backend logs in real-time
docker compose logs postgres      # View postgres logs
docker compose logs --tail=50     # Last 50 lines from all services
```

**Restart just one service:**
```bash
docker compose restart backend
docker compose restart frontend
```

---

## Run Locally (without Docker)

### Start PostgreSQL
```bash
# Option A: Docker (recommended)
docker run -d --name zurich_pg \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=CUSTOMER_BILLING_PORTAL \
  -p 5432:5432 postgres:16-alpine

# Option B: Use your existing PostgreSQL instance
# Create database: CREATE DATABASE "CUSTOMER_BILLING_PORTAL";
```

### Backend
```bash
cd backend
npm install
cp .env.example .env   # configure DB credentials
npm run start:dev      # runs on http://localhost:3001
```

### Frontend
```bash
cd frontend
npm install
cp .env.local.example .env.local   # configure Google OAuth + NEXTAUTH_SECRET
npm run dev                         # runs on http://localhost:3000
```

---

## Sample Customer Data

The following 12 customers from the assignment spec are pre-loaded:

| Name | Email | Location | Product ID | Premium (RM) |
|---|---|---|---|---|
| George Bluth | george.bluth@yahoo.com.my | West Malaysia | 4000 | 521.03 |
| Janet Weaver | janet.weaver@gmail.com | East Malaysia | 5000 | 0.00 |
| Emma Wong | emma.wong@mailsaur.net | East Malaysia | 5000 | 1453.50 |
| Eve Holt | eve.holt@googlemail.co.uk | East Malaysia | 5000 | 210.00 |
| Charles Morris | charles.morris@grabmart.com.my | West Malaysia | 4000 | 700.00 |
| Tracey Ramos | tracey.remos@gmail.com | West Malaysia | 4000 | 0.00 |
| Michael Jackson | michael.jackson@sony.com | East Malaysia | 5000 | 0.00 |
| Gwendolyn Ferguson | gwen.ferguson@bluebottle.com | West Malaysia | 4000 | 342.20 |
| Tobias Funke | tobias.funke@docomo.co.jp | East Malaysia | 4000 | 95.55 |
| Byron Fields | byron.fields@gmail.com | West Malaysia | 4000 | 0.00 |
| George Edwards | george.edwards@yahoo.co.id | East Malaysia | 5000 | 105.90 |
| Rachel Winterson | rachel.winterson@altavista.com | West Malaysia | 4000 | 0.00 |

To seed via API:
```bash
curl -X POST http://localhost:3001/customers \
  -H "Content-Type: application/json" \
  -H "x-user-role: admin" \
  -d '{"email":"george.bluth@yahoo.com.my","firstName":"George","lastName":"Bluth","photo":"https://reqres.in/img/faces/1-image.jpg","location":"West Malaysia","productId":4000,"premiumPaid":521.03}'
```

---

## API Documentation

Swagger UI: **http://localhost:3001/api**

### Role-Based Access Control

All endpoints require the `x-user-role` header:

| Header value | Access |
|---|---|
| `x-user-role: admin` | Full CRUD access |
| `x-user-role: user`  | Read-only (`GET`) |

### Endpoints

| Method | Path | Role | Description |
|--------|------|------|-------------|
| `GET` | `/customers` | user, admin | List all customers |
| `GET` | `/customers/:id` | user, admin | Get customer by ID |
| `POST` | `/customers` | admin | Create a new customer |
| `PATCH` | `/customers/:id` | admin | Update a customer |
| `DELETE` | `/customers/:id` | admin | Delete a customer |

### Asynchronous API Pattern (Bonus Feature)

The application implements a **long-running asynchronous workflow** for insurance applications:

#### Why Async?
- Insurance application processing can take time (validation, underwriting, etc.)
- Instead of blocking the client with a long timeout, the API returns immediately with a request ID
- Client polls for status updates until completion (or gets notified via webhooks in production)

#### Workflow

```
1. Client submits application:
   POST /applications/submit-async
   → Returns HTTP 202 (Accepted) with requestId
   
2. Client polls for status:
   GET /applications/{requestId}/status
   → Returns current state: pending → processing → completed/failed
   
3. When status = "completed", client reads result
```

#### Example: Submit an Insurance Application

```bash
# Step 1: Submit application asynchronously
curl -X POST http://localhost:3001/applications/submit-async \
  -H "Content-Type: application/json" \
  -H "x-user-role: user" \
  -d '{
    "productId": 5000,
    "productName": "Premium Plan",
    "location": "East Malaysia",
    "applicantEmail": "jane.doe@example.com",
    "applicantName": "Jane Doe"
  }'

# Response (HTTP 202):
# {
#   "requestId": "req_abc123xyz",
#   "statusUrl": "/applications/req_abc123xyz/status",
#   "message": "Application submitted. Processing..."
# }
```

#### Example: Poll for Status

```bash
# Step 2: Check status (repeat every 2-3 seconds)
curl http://localhost:3001/applications/req_abc123xyz/status \
  -H "x-user-role: user"

# Response while processing (HTTP 200):
# {
#   "requestId": "req_abc123xyz",
#   "status": "processing",
#   "createdAt": "2026-05-11T10:30:00Z",
#   "completedAt": null
# }

# Response after completion (HTTP 200):
# {
#   "requestId": "req_abc123xyz",
#   "status": "completed",
#   "createdAt": "2026-05-11T10:30:00Z",
#   "completedAt": "2026-05-11T10:30:03Z",
#   "data": { /* application result */ }
# }
```

#### Frontend Integration

The frontend's **Insurance → Submit Application** form uses this async pattern:

1. User fills form and clicks "Submit"
2. Frontend calls `POST /api/insurance` (Next.js server route)
3. Server makes async request to backend, gets `requestId`
4. Frontend stores application in Redux with `status: pending_review`
5. **Insurance Applications** page shows pending applications and polls for updates
6. When status changes to `approved` or `rejected`, UI updates automatically

#### API Endpoints

| Method | Path | Role | Response | Description |
|--------|------|------|----------|-------------|
| `POST` | `/applications/submit-async` | user, admin | 202 Accepted | Submit insurance application; returns requestId for polling |
| `GET` | `/applications/{requestId}/status` | user, admin | 200 OK | Poll application status (pending → processing → completed/failed) |
| `GET` | `/applications` | user, admin | 200 OK | List all submitted applications |

---

## Running Tests

```bash
cd backend
npm test               # run unit tests
npm run test:cov       # run with coverage report
npm run lint           # run ESLint
```

### Test Results (23 tests, 3 suites — all passing)

```
 PASS  src/middleware/role.middleware.spec.ts
  RoleMiddleware
    ✓ should allow request and set userRole for "admin"
    ✓ should allow request and set userRole for "user"
    ✓ should normalise role to lowercase
    ✓ should throw UnauthorizedException when x-user-role header is missing
    ✓ should throw UnauthorizedException for an invalid role value

 PASS  src/customer/customer.service.spec.ts
  CustomerService
    create
      ✓ should create and return a customer when role is admin
      ✓ should throw ForbiddenException when role is user
    findAll
      ✓ should return an array of customers
      ✓ should return an empty array when no customers exist
    findOne
      ✓ should return a customer by id
      ✓ should throw NotFoundException when customer does not exist
    update
      ✓ should update and return the customer when role is admin
      ✓ should throw ForbiddenException when role is user
      ✓ should throw NotFoundException when customer does not exist (admin)
    remove
      ✓ should remove a customer when role is admin
      ✓ should throw ForbiddenException when role is user
      ✓ should throw NotFoundException when customer does not exist (admin)

 PASS  src/customer/customer.controller.spec.ts
  CustomerController
    ✓ should call service.create and return the new customer
    ✓ should return an array of customers
    ✓ should return a single customer by id
    ✓ should call service.update with correct args and return updated customer
    ✓ should pass user role through to service
    ✓ should call service.remove with id and role

Test Suites: 3 passed, 3 total
Tests:       23 passed, 23 total
```

### Test Methodology
- **Jest** — test runner and assertion library
- **`@nestjs/testing`** — `Test.createTestingModule()` bootstraps NestJS in isolation
- **Manual mocks** — TypeORM repository replaced with `jest.fn()` stubs (no real DB needed)
- **AAA pattern** — Arrange → Act → Assert

### Generating Metrics Data for Grafana

To populate the Grafana dashboard with live metrics:

```bash
# Generate 50 normal requests
for i in {1..50}; do
  curl -s -H "x-user-role: user" http://localhost:3001/customers > /dev/null
done

# Generate rate-limit spike (110 requests will trigger 429s after 100th)
for i in {1..110}; do
  curl -s -H "x-user-role: user" http://localhost:3001/customers > /dev/null 2>&1
done
```

Then check Grafana at http://localhost:3003 → **Zurich Backend API Performance**:
- **Request Rate** — shows spike from traffic
- **HTTP Status Codes** — shows `200` responses and `429` throttled responses
- **Response Time Percentiles** (p50, p95, p99) — shows latency distribution
- **Error Rate** — shows 429 spike as "errors"

### Testing API Performance & Rate Limiting

Run this **comprehensive performance test suite** in a single script:

```powershell
# ═══════════════════════════════════════════════════════════════
# ZURICH API — Comprehensive Performance Test Suite
# ═══════════════════════════════════════════════════════════════

Write-Host "=== PERFORMANCE TEST SUITE ===" -ForegroundColor Cyan
Write-Host "Testing: Rate Limiting, Latency, Throughput, Concurrency, RBAC" -ForegroundColor Cyan
Write-Host ""

# ───────────────────────────────────────────────────────────────
# Test 1: Latency Baseline (Single Request)
# ───────────────────────────────────────────────────────────────
Write-Host "[1/5] LATENCY TEST: 10 sequential requests" -ForegroundColor Yellow
$times = @()
for ($i = 1; $i -le 10; $i++) {
  $start = Get-Date
  curl.exe -s -H "x-user-role: user" http://localhost:3001/customers > $null
  $end = Get-Date
  $times += ($end - $start).TotalMilliseconds
}
$avg = ($times | Measure-Object -Average).Average
$min = ($times | Measure-Object -Minimum).Minimum
$max = ($times | Measure-Object -Maximum).Maximum
Write-Host "✓ Average: $($avg)ms | Min: $($min)ms | Max: $($max)ms" -ForegroundColor Green
Write-Host ""

# ───────────────────────────────────────────────────────────────
# Test 2: Concurrent Users (10 users × 10 requests)
# ───────────────────────────────────────────────────────────────
Write-Host "[2/5] CONCURRENCY TEST: 10 concurrent users × 10 requests each" -ForegroundColor Yellow
$start = Get-Date
$jobs = @()
for ($user = 1; $user -le 10; $user++) {
  $job = Start-Job -ScriptBlock {
    param($id)
    for ($req = 1; $req -le 10; $req++) {
      curl.exe -s -H "x-user-role: user" http://localhost:3001/customers > $null
    }
  } -ArgumentList $user
  $jobs += $job
}
Get-Job | Wait-Job > $null
$end = Get-Date
$duration = ($end - $start).TotalSeconds
$throughput = 100 / $duration
Write-Host "✓ 100 requests in $($duration)s = $($throughput) req/sec" -ForegroundColor Green
Write-Host ""

# ───────────────────────────────────────────────────────────────
# Test 3: Rate Limiting (110 requests)
# ───────────────────────────────────────────────────────────────
Write-Host "[3/5] RATE LIMITING TEST: 110 requests (should trigger 429 on #101+)" -ForegroundColor Yellow
$success = 0
$limited = 0
for ($i = 1; $i -le 110; $i++) {
  $response = curl.exe -s -w "`nStatus: %{http_code}" -H "x-user-role: user" http://localhost:3001/customers 2>&1
  if ($response -match "429") {
    $limited++
  } else {
    $success++
  }
  if ($i % 10 -eq 0) { Write-Host "  ...processed $i requests" -ForegroundColor Gray }
}
Write-Host "✓ Success (200): $success | Rate Limited (429): $limited" -ForegroundColor Green
if ($success -ge 95 -and $limited -ge 5) {
  Write-Host "✓ PASS: Rate limiting working correctly" -ForegroundColor Green
} else {
  Write-Host "✗ FAIL: Unexpected rate limit results" -ForegroundColor Red
}
Write-Host ""

# ───────────────────────────────────────────────────────────────
# Test 4: RBAC Enforcement
# ───────────────────────────────────────────────────────────────
Write-Host "[4/5] RBAC ENFORCEMENT TEST" -ForegroundColor Yellow

# Test 4a: Missing header
$status = curl.exe -s -o /dev/null -w "%{http_code}" http://localhost:3001/customers 2>&1
if ($status -eq "401") {
  Write-Host "✓ Missing header blocked (401)" -ForegroundColor Green
} else {
  Write-Host "✗ Missing header returned $status" -ForegroundColor Red
}

# Test 4b: Async without header
$status = curl.exe -s -o /dev/null -w "%{http_code}" -X POST `
  -H "Content-Type: application/json" `
  -d '{"productId":5000,"location":"East Malaysia"}' `
  http://localhost:3001/applications/submit-async 2>&1
if ($status -eq "401") {
  Write-Host "✓ Async POST without header blocked (401)" -ForegroundColor Green
} else {
  Write-Host "✗ Async POST without header returned $status" -ForegroundColor Red
}

# Test 4c: Async with header
$json = @{ productId=5000; location="East Malaysia" } | ConvertTo-Json
$status = curl.exe -s -o /dev/null -w "%{http_code}" -X POST `
  -H "Content-Type: application/json" `
  -H "x-user-role: user" `
  -d $json `
  http://localhost:3001/applications/submit-async 2>&1
if ($status -eq "202") {
  Write-Host "✓ Async POST with header accepted (202)" -ForegroundColor Green
} else {
  Write-Host "✗ Async POST with header returned $status" -ForegroundColor Red
}
Write-Host ""

# ───────────────────────────────────────────────────────────────
# Test 5: Async API End-to-End
# ───────────────────────────────────────────────────────────────
Write-Host "[5/5] ASYNC API TEST: Submit & poll application" -ForegroundColor Yellow
$json = @{
  productId = 5000
  location = "East Malaysia"
  applicantName = "Performance Test"
} | ConvertTo-Json

$response = curl.exe -s -X POST `
  -H "Content-Type: application/json" `
  -H "x-user-role: user" `
  -d $json `
  http://localhost:3001/applications/submit-async | ConvertFrom-Json

Write-Host "✓ Application submitted: $($response.requestId)" -ForegroundColor Green

$completed = $false
for ($poll = 1; $poll -le 5; $poll++) {
  Start-Sleep -Seconds 1
  $status = curl.exe -s -H "x-user-role: user" `
    http://localhost:3001/applications/$($response.requestId)/status | ConvertFrom-Json
  
  if ($status.status -eq "completed") {
    Write-Host "✓ Completed after $poll polls" -ForegroundColor Green
    $completed = $true
    break
  } else {
    Write-Host "  Poll $poll: $($status.status)..." -ForegroundColor Gray
  }
}
if (-not $completed) {
  Write-Host "⚠ Still processing after 5 polls" -ForegroundColor Yellow
}
Write-Host ""

# ───────────────────────────────────────────────────────────────
# Summary & Next Steps
# ───────────────────────────────────────────────────────────────
Write-Host "=== PERFORMANCE TEST COMPLETE ===" -ForegroundColor Cyan
Write-Host "Next: Wait 10 seconds, then check Grafana dashboard" -ForegroundColor Cyan
Write-Host "URL: http://localhost:3003 (admin/admin)" -ForegroundColor Cyan
Write-Host "Dashboard: Zurich Backend API Performance" -ForegroundColor Cyan
Start-Sleep -Seconds 10
```

**Expected Results:**
- ✅ Latency: 10-50ms average
- ✅ Throughput: 50-150 req/sec
- ✅ Rate limiting: ~95 success, ~15 limited (after 100 threshold)
- ✅ RBAC: 401 without header, 202 with header
- ✅ Async: completes within 5 polls (~5 seconds)

**After running, check Grafana** (http://localhost:3003):
- Request rate spike
- HTTP status codes (200s and 429s)
- Response time percentiles (p50, p95, p99)
- Error rate visualization

---

## Architecture — Business Logic Security

All business logic is hidden from the browser by design:

```
Browser → localhost:3000/api/customers  (Next.js Server Route)
                    ↓
         Validates session (NextAuth)
         Adds x-user-role header
                    ↓
         localhost:3001/customers  (NestJS — never exposed to browser)
                    ↓
         PostgreSQL
```

The browser **never** communicates with NestJS directly. `BACKEND_URL` and `x-user-role` logic live entirely on the server.

## Redux Application State

State management is fully implemented via Redux Toolkit:

| Slice | Actions | Usage |
|---|---|---|
| `customerSlice` | `setCustomers`, `setLoading`, `setError` | `CustomerList` component dispatches on mount, reads via `useSelector` |
| `claimsSlice` | `setClaims`, `addClaim`, `setLoading`, `setError` | `ClaimsForm` dispatches on submit, reads history via `useSelector` |

Verify with the **Redux DevTools** browser extension — `customer/setCustomers` and `claims/addClaim` actions are visible live.

## Bonus Features Implemented

| Feature | Status |
|---|---|
| Middleware for role-checking | ✅ `RoleMiddleware` validates `x-user-role` header on all `/customers` routes |
| Docker Compose | ✅ Full stack: Postgres, Backend, Frontend, Prometheus, Grafana |
| Containerised with Docker | ✅ Multi-stage Dockerfiles for both services |
| Unit tests — 23 passing | ✅ Service, Controller, and Middleware specs (Jest + manual mocks) |
| ESLint linter | ✅ Configured for NestJS with `@typescript-eslint` |
| API performance monitoring | ✅ Prometheus + Grafana dashboard (request rate, latency p50/p95/p99, error rate, heap memory, CPU) |
| Handle high-traffic loads | ✅ TypeORM connection pooling; stateless API design |
