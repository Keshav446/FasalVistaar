# 🌾 FasalVistaar

**A Smart Agricultural Knowledge, Product Verification & Local Seller Discovery Platform**

FasalVistaar is a full-stack web application designed to help farmers make more informed decisions about agricultural inputs. It brings agricultural and crop information, AI-assisted guidance, product verification, product comparison, and local shop discovery into one platform. Farmers can check product details using a QR code, manual product information, or a package image; explore crop guidance; compare agricultural products; and find sellers who stock a product.

> **Important verification note:** FasalVistaar performs database-record matching and status checks. OCR extracts text from a package image; OCR or an AI-generated explanation alone does **not** establish that a physical product is genuine. A positive result means the submitted details matched an active record in the application's product database.

---

## Contents

- [Project at a glance](#project-at-a-glance)
- [Problem and users](#problem-and-users)
- [Features](#features)
- [Technology stack](#technology-stack)
- [Advanced and additional engineering features](#advanced-and-additional-engineering-features)
- [System architecture](#system-architecture)
- [Application workflows](#application-workflows)
- [Database design](#database-design)
- [API overview](#api-overview)
- [Project structure](#project-structure)
- [Local installation and setup](#local-installation-and-setup)
- [Environment variables](#environment-variables)
- [Running the application](#running-the-application)
- [Security considerations](#security-considerations)
- [Deployment and demonstration checklist](#deployment-and-demonstration-checklist)
- [Limitations and future improvements](#limitations-and-future-improvements)
- [Team and contributions](#team-and-contributions)

---

## Project at a glance

| Item | Details |
|---|---|
| Project | FasalVistaar |
| Application type | Full-stack, role-based agricultural web application |
| Frontend | React 19, Vite, React Router |
| Backend | Node.js, Express 5 (CommonJS) |
| Database | MongoDB with Mongoose |
| AI services | Groq API (chatbot and product information) |
| Product image text extraction | Tesseract.js OCR |
| QR scanning | `html5-qrcode` |
| Caching | `node-cache` |
| Request limiting | `express-rate-limit` |
| Validation | Zod |
| Repository | [Keshav446/FasalVistaar](https://github.com/Keshav446/FasalVistaar) |

## Problem and users

Farmers often need to consult several sources to learn about crops, understand agricultural inputs, compare product options, and locate nearby shops. They may also find it difficult to interpret product packaging or determine whether a package's details correspond to a trusted product record.

FasalVistaar aims to make these tasks easier through one application.

### User roles

- **Farmer:** explores crop information, uses agricultural assistance, verifies product details, compares products, and discovers sellers.
- **Seller:** manages a shop profile and the products, prices, and quantities available in the shop.
- **Admin:** manages users, shop verification, catalogue information, support messages, and dashboard statistics.

The backend user model defines the roles `farmer`, `seller`, and `admin`. Public registration permits farmer and seller registration; admin registration is explicitly disallowed in the registration controller. Admin accounts therefore need to be provisioned through the project's administrative setup process.

## Features

### 1. Product verification

The verification module supports three workflows:

**Manual entry**

1. The user enters product name, brand, batch number, and category (and optionally the registration number).
2. The backend searches candidate records in the `Product` collection.
3. Submitted values are normalised and compared with candidate fields.
4. A matching record's status is considered. Active records can produce a `verified` result when the match threshold is met; recalled or suspended records produce `suspicious`; insufficient or inactive matches remain `unverified`.
5. The request and result are stored in the `Verification` collection.

**QR scan**

1. The React client uses `html5-qrcode` to access the camera and decode the QR content.
2. The decoded text is sent to `POST /api/verification/qr` as `qrCodeId`.
3. The backend looks up the `Product` record by `qrCodeId`, checks the stored status, and stores the verification attempt. **Implementation detail:** the current QR controller counts the required fields that are non-empty on the matched database record; it does not independently compare the QR payload against a manufacturer service or a second data source. This limitation should be addressed before treating the QR result as strong authenticity proof.

**Image upload and OCR**

1. The user selects a JPG/JPEG/PNG image or captures one using the browser camera.
2. Multer accepts one image, with a 5 MB size limit and file-type/extension checks.
3. Tesseract.js extracts text from the uploaded image.
4. The backend derives likely product name, brand, batch number, and category from the extracted label text and returns them for user review.
5. The user confirms/corrects the extracted details. The confirmation is sent to `POST /api/verification/image/verify`.
6. The backend compares the confirmed details against product records and saves the result in `Verification`.

**Verification result statuses:** `pending`, `verified`, `suspicious`, `unverified`, and `failed`.

> The repository currently uses a locally stored `backend/Uploads` directory for image uploads. Configure persistent/cloud storage before relying on uploaded files in an ephemeral production environment.

### 2. AI agricultural chatbot

The Ask Expert chatbot sends the current message and a limited conversation history to the backend, which calls the Groq chat-completions API. Its system instructions focus on practical agricultural information, language/script matching, and avoiding invented pesticide/fertilizer dosages. The chatbot asks users to rely on product labels, soil testing, and local agricultural experts for precise application guidance.

### 3. AI-assisted product information

After a product verification workflow, the application can request general product information from the backend's Groq integration. The result can include an overview, common uses, general usage guidance, safety/storage suggestions, and a label checklist. The endpoint explicitly instructs the model not to claim that a specific package or batch is genuine.

### 4. Crop knowledge and regional recommendations

The crop knowledge module exposes crop information such as local/Hindi name, crop category, growing season, soil, climate, sowing, irrigation, fertilizers, common pests, harvesting, and regional recommendation details. Regional recommendation entries can include state, district, agro-climatic zone, season, precautions, source, source URL, and last-verified date.

### 5. Product catalogue and comparison

Farmers can search/filter catalogue products, apply crop/category/type/budget filters, sort products, open product details, and compare between two and four products of the same category/type. The backend calculates a product match score using crop/budget context.

### 6. Local seller discovery

The seller directory supports search, verified-shop filtering, and pagination. Product-specific seller discovery checks stock availability and can calculate distance from supplied coordinates, then rank matching sellers. Seller accounts can manage their own shop and stock; admin authorization is required to change shop verification status or rating.

### 7. Admin dashboard and support management

Admin routes provide dashboard counts and management operations for support messages, shops, users, and catalogue products. Support records track status (`pending`, `in-progress`, `resolved`), an optional admin note, and the user who handled the request.

---

## Technology stack

| Layer | Technologies | Purpose |
|---|---|---|
| Frontend | React 19, Vite 8, React Router 7 | Single-page application and navigation |
| UI utilities | `lucide-react`, CSS | Icons and component styling |
| Client state | React Context API and hooks | Shared authentication and location state |
| QR decoding | `html5-qrcode` | Reads QR content using the device camera |
| Backend | Node.js, Express 5 | REST API and server-side application logic |
| Database | MongoDB Atlas/local MongoDB, Mongoose 9 | Persistent application data and schema validation |
| Authentication | `bcryptjs`, `jsonwebtoken`, cookie-parser | Password hashing, signed JWT and cookie handling |
| Session security | MongoDB session model, CSRF token hashing | Active/revoked session checks and CSRF protection |
| Image upload | Multer | Multipart image upload handling |
| OCR | Tesseract.js | Extracts visible text from product-label images |
| AI | Groq SDK/API, Google GenAI SDK configuration | Agricultural chatbot and product information |
| Caching | `node-cache` | In-memory caching of selected GET responses |
| Rate limiting | `express-rate-limit` | Limits API and write requests |
| Validation | Zod | Validates and normalises selected API inputs |
| Security middleware | Helmet, CORS | HTTP security headers and allowed-origin policy |

---

## Advanced and additional engineering features

The course requires at least two meaningful features beyond the basic MERN stack. The repository contains the following implemented mechanisms. Demonstrate them live and explain their purpose rather than describing a dependency that is not used.

### A. API response caching (`node-cache`)

- Selected GET endpoints use `cacheResponse` middleware.
- Cache keys are based on the request URL.
- Cached responses include the `X-Cache` response header with `HIT` or `MISS`.
- The default cache lifetime is 60 seconds (some routes use a shorter TTL).
- `clearCache()` flushes cached responses after relevant catalogue/shop create, update, or delete operations.
- CORS exposes `X-Cache` so browser code can read the header.

**Why it is useful:** repeated catalogue and seller reads can be served without repeating the same database query during the cache lifetime.

**How to demonstrate:** call a cached GET endpoint twice and inspect `X-Cache` in the browser network panel or API client. Show `MISS` on the initial request and `HIT` on a repeated request; then modify related data and show that a subsequent request is refreshed.

**Scope note:** this is an in-process NodeCache instance. It is not a shared/distributed cache across multiple backend instances, and cache invalidation currently flushes the whole cache.

### B. API rate limiting (`express-rate-limit`)

- The backend applies a general API limit of 200 requests per 15-minute window.
- Write routes can additionally use a stricter limit of 30 requests per 15-minute window.
- Exceeded requests receive HTTP `429` with a JSON message.

**Why it is useful:** limits repeated requests and reduces abuse or accidental request bursts.

**How to demonstrate:** use an API client to exceed the configured limit in a controlled test and show the HTTP `429` response. For write endpoints, demonstrate the lower write limit separately where appropriate.

**Scope note:** the current configuration uses the default in-memory store. For multi-instance production deployments, use a shared rate-limit store.

### C. OCR-based product-label reading (`Tesseract.js`)

Tesseract.js recognises text in a user-uploaded package image. The extracted text is parsed to propose product details, which the user reviews before the backend performs the product-record match. This is a computer-vision/text-recognition workflow; it is not an image classifier trained to identify counterfeit packaging.

### D. QR scanning (`html5-qrcode`)

The browser scans a QR code, returns its decoded text, and submits that value as a lookup key. The backend searches the verification product collection for the corresponding `qrCodeId` and checks the stored record status.

### E. AI integration (Groq)

The chatbot sends a prompt and up to the latest ten valid conversation-history messages to Groq. The product-information endpoint uses Groq to generate general product guidance from submitted product details. AI output is informational and is not used as proof of batch authenticity.

### F. Validation and centralised error handling

Zod validators are applied to selected catalogue, seller and admin endpoints. The validation middleware rejects invalid request data and passes a structured `400` error to the central error handler. The error handler also normalises Mongoose cast/validation errors, duplicate-key errors and malformed JSON errors.

---

## System architecture

The following diagram describes the main components and verified request paths in the repository. Add your own presentation architecture image under `docs/` and replace the Mermaid block with that image if you prefer a single visual.

```mermaid
flowchart TB
    U[Farmer / Seller / Admin] --> FE[React + Vite SPA\nReact Router + Context]
    FE -->|HTTPS / REST JSON| API[Express 5 API\nHelmet + CORS + JSON + Cookie Parser]
    FE -->|QR decode in browser| QR[html5-qrcode]
    QR -->|Decoded QR ID| API
    FE -->|Product image multipart| API
    API --> UP[Multer Upload Middleware]
    UP --> OCR[Tesseract.js OCR]
    OCR --> CTRL
    API --> AUTH[Auth / RBAC / CSRF Middleware]
    API --> VALID[Zod Validation]
    API --> LIMIT[API + Write Rate Limit]
    API --> CACHE[NodeCache GET Cache]
    API --> CTRL[Controllers / Services]
    CTRL <--> DB[(MongoDB via Mongoose)]
    CTRL --> AI[Groq API]
    CTRL --> RESP[JSON API Response]
    RESP --> FE
```

### Main request flow

1. The user interacts with the React SPA.
2. The frontend sends HTTP requests to the Express API.
3. Express applies common middleware and the route-specific middleware chain (authentication/authorisation, CSRF, validation, caching or rate limiting as configured by the route).
4. Controllers execute application rules and read/write MongoDB through Mongoose models.
5. Selected workflows call external AI APIs; image verification additionally uses Multer and Tesseract.js, while QR content is decoded in the browser.
6. The API returns a JSON response to the frontend, which updates the relevant view.

> **Architecture accuracy:** QR decoding occurs in the browser. Image OCR is performed by the backend after Multer receives the image. MongoDB is the persistent database. NodeCache is process memory; no Redis service, queue worker, or cloud object-storage integration is evidenced in the inspected implementation.

---

## Application workflows

### Authentication workflow

```mermaid
sequenceDiagram
    participant Browser
    participant API as Express API
    participant UserDB as MongoDB (User)
    participant SessionDB as MongoDB (Session)
    Browser->>API: POST /api/auth/login
    API->>UserDB: Find user by normalised email
    UserDB-->>API: User + password hash
    API->>API: bcrypt.compare(password, hash)
    API->>SessionDB: Create session and store CSRF token hash
    API->>API: Sign JWT containing user ID, role and session ID
    API-->>Browser: Set HttpOnly token cookie + return CSRF token
    Browser->>API: Protected request with cookie
    API->>SessionDB: Check active, unexpired, non-revoked session
    API-->>Browser: Authorised response (if valid)
```

### Product-verification workflow

```mermaid
flowchart TD
    A[Choose verification method] --> B[Manual product details]
    A --> C[Scan QR in browser]
    A --> D[Upload or capture product image]
    B --> E[Manual verification API]
    C --> F[QR ID lookup API]
    D --> G[Multer upload]
    G --> H[Tesseract.js OCR]
    H --> I[User reviews and confirms extracted fields]
    I --> J[Image verification API]
    E --> K[Match Product record and evaluate status]
    F --> K
    J --> K
    K --> L[Save Verification history]
    L --> M[Return status and matched/unmatched fields]
```

---

## Database design

MongoDB is document-oriented, so the schema below shows collections and logical references rather than relational SQL tables. The core collection definitions and references were derived from the Mongoose model files in the repository.

### Collection overview

| Collection / Mongoose model | Purpose | Important fields | Relationships |
|---|---|---|---|
| `users` (`User`) | Login identity and role | `name`, `email`, `password` (hash), `phone`, `location`, `farmName`, `businessName`, `role` | One user can own one `Seller` profile; one user can have multiple `Session` records |
| `sessions` (`Session`) | Active/revoked login sessions and CSRF hash | `userId`, `expiresAt`, `revokedAt`, `csrfTokenHash`, `userAgent`, `ipAddress` | `userId` references `User` |
| `sellers` (`Seller`) | Shop profile and stock | `owner`, `name`, `area`, `phone`, `address`, `rating`, `verified`, `location`, `stock[]` | `owner` references `User`; each `stock.product` references `ShopProduct` |
| `shopproducts` (`ShopProduct`) | Product catalogue for comparison and shop inventory | `name`/product descriptive fields, `brand`, `category`, `type`, `crops`, `price`, `unit`, `rating`, `ingredients`, `specs`, `verification` (see schema note below) | Referenced by `Seller.stock.product` |
| `products` (`Product`) | Product/batch records used by verification | `productName`, `brand`, `category`, `batchNumber`, `registrationNumber`, `manufacturer`, `qrCodeId`, authorisation metadata, `status` | Referenced by `Verification.product` |
| `verifications` (`Verification`) | Verification attempt history | `product`, submitted product fields, `method`, `status`, `resultMessage` | `product` references `Product`; can be null if no record matches |
| `crops` (`Crop`) | Crop knowledge content | `name`, `hindi`, `category`, `slug`, `growingSeason`, `soil`, `climate`, `sowing`, `irrigation`, `fertilizers`, `commonPests`, `harvesting`, `regionalRecommendations[]` | Regional recommendation data is embedded in each crop document |
| `regions` (`Region`) | State/UT reference list | `state`, `stateCode`, `type` | Used as a location reference list; crop regional recommendations currently store state/district strings rather than a `Region` ObjectId |
| `supportqueries` (`SupportQuery`) | User support/contact messages | `name`, `email`, `subject`, `message`, `status`, `adminNote`, `handledBy` | `handledBy` references `User` |

> **Important model distinction and schema check:** `Product` is the verification/batch model. `ShopProduct` is the catalogue/inventory model. The current repository's `ShopProduct` Mongoose file contains batch-verification-style fields, while the product validators/controller also use catalogue fields such as `name`, `crops`, `price`, `unit`, `type`, `ingredients`, and `specs`. Before treating the catalogue schema table as a fully synchronised schema, reconcile `backend/models/ShopProduct.js` with `backend/validators/productValidators.js` and the product UI/data seed files. The diagram below shows the actual reference structure that is clear from the current model files.

### Entity relationship diagram

```mermaid
erDiagram
    USER ||--o{ SESSION : has
    USER ||--o| SELLER : owns
    SELLER ||--o{ SELLER_STOCK : maintains
    SHOPPRODUCT ||--o{ SELLER_STOCK : listed_in
    PRODUCT ||--o{ VERIFICATION : matched_by
    USER ||--o{ SUPPORTQUERY : handles

    USER {
      ObjectId _id PK
      string name
      string email UK
      string password_hash
      string phone
      string location
      string role
    }
    SESSION {
      ObjectId _id PK
      ObjectId userId FK
      date expiresAt
      date revokedAt
      string csrfTokenHash
    }
    SELLER {
      ObjectId _id PK
      ObjectId owner FK
      string name
      string area
      boolean verified
      number rating
    }
    SELLER_STOCK {
      ObjectId product FK
      number price
      number quantity
    }
    SHOPPRODUCT {
      ObjectId _id PK
      string productName
      string brand
      string category
      string batchNumber
      string status
    }
    PRODUCT {
      ObjectId _id PK
      string productName
      string brand
      string batchNumber
      string qrCodeId UK
      string status
    }
    VERIFICATION {
      ObjectId _id PK
      ObjectId product FK
      string method
      string status
      string resultMessage
    }
    SUPPORTQUERY {
      ObjectId _id PK
      ObjectId handledBy FK
      string subject
      string status
    }
```

**Note:** `ShopProduct` and `Product` should remain separate entities in this diagram. The catalogue model/schema mismatch described above still needs to be corrected in the application.

### Key relationship explanations

- `User` → `Seller`: `Seller.owner` is a unique ObjectId reference to the owning user. A seller profile belongs to one account.
- `User` → `Session`: a session belongs to a user. A TTL index on `expiresAt` allows MongoDB to expire old session documents.
- `Seller` → `ShopProduct`: a seller stores a `stock` array. Each entry has a `product` ObjectId reference, `price`, and `quantity`. The reference is populated when catalogue details are needed.
- `Product` → `Verification`: each verification history entry stores the submitted information and optionally references the matched product record. An unmatched attempt can have `product: null`.
- `User` → `SupportQuery`: `handledBy` optionally identifies the admin who handled the support request.
- `Crop` regional recommendations are embedded subdocuments, not a separate collection in the inspected model.

---

## API overview

All backend routes are mounted under `/api` unless stated otherwise.

| Base path | Method / endpoint | Purpose |
|---|---|---|
| `/api/auth` | `POST /register` | Register farmer or seller |
| `/api/auth` | `POST /login` | Login and create a session |
| `/api/auth` | `GET /me` | Return current authenticated user |
| `/api/auth` | `POST /logout` | Revoke current session and clear cookie (CSRF protected) |
| `/api/auth` | `GET /csrf` | Restore a CSRF token for the active session |
| `/api/verification` | `POST /manual` | Verify manually submitted product details |
| `/api/verification` | `POST /qr` | Verify a decoded QR code ID |
| `/api/verification` | `POST /image` | Upload image and extract label text using OCR |
| `/api/verification` | `POST /image/verify` | Verify user-confirmed OCR fields |
| `/api/verification` | `POST /ai-info` | Request general product information from Groq |
| `/api/chatbot` | `POST /message` | Ask the agricultural chatbot |
| `/api/products` | `GET /` | Search/filter/sort/paginate catalogue products |
| `/api/products` | `GET /compare` | Compare 2–4 products |
| `/api/products` | `GET /:id` | Get product details |
| `/api/products` | `GET /:id/sellers` | Find sellers stocking the product |
| `/api/products` | `POST /`, `PUT /:id`, `DELETE /:id` | Admin catalogue CRUD |
| `/api/sellers` | `GET /`, `GET /:id`, `GET /mine` | List/get seller profiles |
| `/api/sellers` | `POST /`, `PUT /:id`, `DELETE /:id` | Manage shop profile (owner/admin controls) |
| `/api/sellers` | `PUT /:id/stock`, `DELETE /:id/stock/:productId` | Update/remove shop stock |
| `/api/crops` | `GET /`, `GET /:slug` | List crops and fetch crop details |
| `/api/regions` | `GET /states` | List states and union territories |
| `/api/admin` | `GET /stats`, `/messages`, `/shops`, `/products`, `/users` | Admin dashboard data and listings |
| `/api/support` | `POST /submit` | Submit a support query |
| `/api` | `GET /health` | API health endpoint |

For exact request bodies, response shapes and middleware requirements, refer to the route, controller and validator files in `backend/`.

---

## Project structure

The repository currently uses `/client` and `/backend` directory names (the course handout describes the equivalent folders as `/client` and `/server`).

```text
FasalVistaar/
├── client/                         # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── components/             # Shared layout/UI components
│   │   ├── context/                # AuthContext and LocationContext
│   │   ├── dashboards/             # Admin and seller dashboards
│   │   ├── features/
│   │   │   ├── Authentication/
│   │   │   ├── Verification/
│   │   │   ├── chatbot/
│   │   │   ├── home/
│   │   │   ├── knowledge/
│   │   │   ├── products/
│   │   │   ├── sellers/
│   │   │   └── HelpSupport/
│   │   ├── services/               # API and feature service helpers
│   │   ├── styles/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/                        # Express 5 backend (CommonJS)
│   ├── config/                     # DB, cookies and AI client configuration
│   ├── controller/                 # Verification and support controllers
│   ├── controllers/                # Auth, admin, catalogue, crop, seller, AI controllers
│   ├── middleware/                 # Auth, CSRF, upload, cache, rate limit, validation
│   ├── models/                     # Mongoose schemas/models
│   ├── routes/                     # REST API routes
│   ├── validators/                 # Zod schemas
│   ├── utils/                      # Shared utilities
│   ├── scripts/                    # Admin creation and helper scripts
│   ├── Uploads/                    # Uploaded product images (local storage)
│   ├── server.js                   # Express application entry point
│   └── package.json
│
└── README.md
```

---

## Local installation and setup

### Prerequisites

- Node.js (use a current LTS release compatible with the installed dependencies)
- npm
- MongoDB Atlas connection string or a local MongoDB instance
- API key for Groq if you want to use the AI chatbot and AI product-information endpoints
- Google Gemini API key only if the corresponding Gemini integration is enabled in the version you run

### 1. Clone the repository

```bash
git clone https://github.com/Keshav446/FasalVistaar.git
cd FasalVistaar
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure backend environment

Create `backend/.env` using the variables in the [Environment variables](#environment-variables) section. Do not commit this file.

### 4. Start the backend

```bash
npm run dev
```

The backend entry point is `backend/server.js`. It connects to MongoDB before starting the Express listener. The default backend port in the server code is `5000` unless `PORT` is configured.

### 5. Install frontend dependencies

Open a second terminal from the repository root:

```bash
cd client
npm install
```

### 6. Configure frontend environment

Create `client/.env` and set `VITE_API_URL` to the backend base URL, for example:

```env
VITE_API_URL=http://localhost:5000
```

The repository contains more than one frontend API-base fallback, so set `VITE_API_URL` explicitly to avoid inconsistent local fallback ports.

### 7. Start the frontend

```bash
npm run dev
```

Vite normally serves the development app at `http://localhost:5173`.

---

## Environment variables

Create `backend/.env` with the keys required by your selected features and deployment environment. The exact keys read by the inspected backend include:

```env
# Server
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# MongoDB
MONGO_URI=your_mongodb_connection_string

# Authentication
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d

# AI services
GROQ_API_KEY=your_groq_api_key
GEMINI_API_KEY=your_gemini_api_key
# Optional keys are present in configuration files; only set them if their integrations are used.
DEEPSEEK_API_KEY=your_deepseek_api_key
XAI_API_KEY=your_xai_api_key
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000
```

**Never commit real credentials, database URLs, API keys, JWT secrets, or `.env` files.** Keep `.env.example` files with placeholder values only. Because Vite exposes variables prefixed with `VITE_` to the browser bundle, never put server secrets in frontend environment variables.

---

## Running the application

From the repository root, run the backend and frontend in separate terminals:

**Terminal 1 – backend**

```bash
cd backend
npm run dev
```

**Terminal 2 – frontend**

```bash
cd client
npm run dev
```

Useful backend scripts include:

```bash
npm start
npm run dev
npm run create:admin
npm run seed:crops
npm run seed:regional
npm run seed:regions
```

The backend `package.json` also contains separate Rajasthan crop seed scripts. Run seed scripts only after checking their contents and confirming the target database.

### Health check

Once the backend has started, open:

```text
GET http://localhost:5000/api/health
```

The current endpoint returns an API-running response. It reports a static `database: "Connected"` field; use the backend startup logs and MongoDB connection status as the authoritative database connection check.

---

## Security considerations

The inspected backend implements several baseline protections:

- Passwords are hashed with `bcryptjs` (12 salt rounds in registration).
- Login issues a signed JWT in an HTTP-only cookie.
- Cookie `secure` and `sameSite` options change for production.
- The JWT includes a session ID; protected requests also check that the matching MongoDB session exists, is not revoked, and has not expired.
- CSRF tokens are generated randomly; only their SHA-256 hashes are stored in the session, and the incoming token is compared using a timing-safe comparison.
- Role-based authorization distinguishes `farmer`, `seller`, and `admin`.
- Helmet configures security-related HTTP headers.
- CORS uses an allowlist and credentials support.
- Zod validates selected write/query inputs.
- Rate limits reduce excessive API requests.
- Centralised error middleware normalises API errors.

Security is an ongoing process. Review route coverage and production configuration before deployment, keep dependencies updated, and never expose secrets in the repository.

---

## Deployment and demonstration checklist

The course submission asks for a public GitHub repository and live application URL. Add your actual deployment links and demo account details here before submission.

| Item | Value |
|---|---|
| Live frontend | `ADD_FRONTEND_DEPLOYMENT_URL` |
| Backend base URL | `ADD_BACKEND_DEPLOYMENT_URL` |
| API health URL | `ADD_BACKEND_DEPLOYMENT_URL/api/health` |
| Demo farmer account | `ADD_DEMO_FARMER_EMAIL` |
| Demo seller account | `ADD_DEMO_SELLER_EMAIL` |
| Demo admin account | `ADD_DEMO_ADMIN_EMAIL` |
| Demo passwords | Share securely with the evaluator; do not publish real passwords in a public repository |

### Suggested 12-minute demo sequence

1. **Problem and users (1 min):** explain the farmer/seller problem and the three account roles.
2. **Architecture and data model (1 min):** point out React, Express, MongoDB, AI API, OCR, QR, cache and rate limiter.
3. **Farmer workflow (3 min):** show crop knowledge, AI chatbot and regional information.
4. **Verification (3 min):** demonstrate manual verification, QR lookup and image upload → OCR → user confirmation → database match.
5. **Products and sellers (2 min):** compare catalogue products and show seller stock/location discovery.
6. **Advanced features and admin (2 min):** demonstrate cache HIT/MISS, controlled rate-limit response, and admin management.

Keep all relevant accounts logged in and both frontend/backend services running before the slot, as requested in the presentation instructions.

---

## Limitations and future improvements

The following are sensible next steps and should not be mistaken for already completed features:

- Reconcile `ShopProduct` model fields with catalogue validators/controllers and product seed data.
- Add automated unit/API tests and a documented test command. The current backend `test` script is a placeholder and exits with an error.
- Use a shared Redis-compatible store for cache and rate limiting if the backend is scaled to multiple instances.
- Move product image uploads from local disk to persistent object storage (for example, S3 or Cloudinary) for production deployment. Add `Uploads/` to `backend/.gitignore`, keep only an empty-folder placeholder if needed, and untrack already committed runtime images with `git rm -r --cached backend/Uploads` (this keeps local files on disk).
- Add manufacturer/distributor API integrations or a documented, auditable verification data onboarding process. Current verification is based on records maintained in the application's database, not a live manufacturer lookup.
- Add API documentation (OpenAPI/Swagger) and publish endpoint examples.
- Review route-by-route authentication, CSRF and validation coverage, including any endpoints that should be private.
- Add monitoring, structured logs, and error reporting for production.
- Add a dedicated user-facing privacy/retention policy for uploaded images and verification history.

---

## Team and contributions

> Replace the placeholders below with the exact names and contributions of all team members before submitting. The course requires evidence of contributions from each member's own GitHub account.

| Team member | Responsibilities / contributions |
|---|---|
| `Keshav Maheshwari` | `implemented home , knowledge , authentication[backend] , seller[backend] ` |
| `Vibhuti Seth` | `implemented verification , help and support , login , resend  , chatbot` |
| `Muskan Sancheti` | `implemented seller , admin , shopsavailable , compareproducts` |

---

## Acknowledgements

Built as a semester project for **CS1237 – Full Stack Application Development**. The project applies the MERN stack to an agricultural information and product-verification use case.
