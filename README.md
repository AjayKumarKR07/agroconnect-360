<div align="center">

# 🌾 AgroConnect 360
### Integrated Digital Agriculture, Market Intelligence & Agricultural Commerce Platform

[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express-5.2-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas%20%2F%20Mongoose%209.8-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![scikit-learn](https://img.shields.io/badge/scikit--learn-RandomForest-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white)](https://scikit-learn.org/)
[![Razorpay](https://img.shields.io/badge/Razorpay-Payment%20Gateway-02042B?style=for-the-badge&logo=razorpay&logoColor=3395FF)](https://razorpay.com/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

**Repository:** [https://github.com/AjayKumarKR07/agroconnect-360](https://github.com/AjayKumarKR07/agroconnect-360)  
**Author:** Ajay Kumar K R  
**Project Category:** Final-Year Engineering Capstone Project / KSCST Student Project Programme (SPP) Documentation

<p align="center">
  <em>AgroConnect 360 is an integrated digital agriculture platform combining farm crop management, AI-assisted visual crop disease diagnosis, APMC mandi market intelligence, machine learning price forecasting, hyperlocal weather advisories, digital commerce, online payments, and international agricultural export workflows into a unified ecosystem.</em>
</p>

</div>

---

## 🚀 Live Demo

<div align="center">

| Service | URL | Status |
|---|---|---|
| 🌐 **Frontend (Vercel)** | [https://agroconnect-360.vercel.app](https://agroconnect-360.vercel.app) | ![Vercel](https://img.shields.io/badge/Vercel-Deployed-black?style=flat-square&logo=vercel) |
| 🌾 **Farmer Dashboard** | [https://agroconnect-360.vercel.app/farmer/dashboard](https://agroconnect-360.vercel.app/farmer/dashboard) | ![Live](https://img.shields.io/badge/Route-Live-brightgreen?style=flat-square) |
| ⚙️ **Backend API (Render)** | [https://agroconnect-360.onrender.com](https://agroconnect-360.onrender.com) | ![Render](https://img.shields.io/badge/Render-Deployed-46E3B7?style=flat-square&logo=render) |
| 🏥 **Backend Health Check** | [https://agroconnect-360.onrender.com/api/health](https://agroconnect-360.onrender.com/api/health) | ![API](https://img.shields.io/badge/API-Online-brightgreen?style=flat-square) |

</div>

> [!NOTE]
> The frontend is deployed on **Vercel** (React + Vite SPA) and the backend REST API is deployed on **Render** (Node.js + Express). All React Router routes — including `/farmer/dashboard`, `/user/dashboard`, `/exporter/dashboard`, `/admin/login`, and `/admin/dashboard` — are served correctly when accessed directly or refreshed via [frontend/vercel.json](frontend/vercel.json).

---

## 📑 Table of Contents

1. [Live Demo](#-live-demo)
2. [Project Overview](#1-project-overview)
3. [Problem Statement](#2-problem-statement)
4. [Project Objectives](#3-project-objectives)
5. [Feature Comparison Table](#4-feature-comparison-table)
6. [User Roles and Permissions](#5-user-roles-and-permissions)
7. [System Architecture](#6-system-architecture)
8. [Major Workflow Diagrams](#7-major-workflow-diagrams)
   - [A. Authentication & Session Management](#a-authentication--session-management-workflow)
   - [B. Farmer-to-Buyer Marketplace & Order Workflow](#b-farmer-to-buyer-marketplace--order-workflow)
   - [C. AI Crop Disease Diagnosis Workflow](#c-ai-crop-disease-diagnosis-workflow)
   - [D. Market Intelligence & Price Forecasting Workflow](#d-market-intelligence--price-forecasting-workflow)
   - [E. Agricultural Export Workflow](#e-agricultural-export-workflow)
   - [F. Administration & Governance Workflow](#f-administration--governance-workflow)
9. [Technology Stack](#8-technology-stack)
10. [Database Design & Data Models](#9-database-design--data-models)
11. [RESTful API Documentation](#10-restful-api-documentation)
12. [Security Architecture & Implementation](#11-security-architecture--implementation)
13. [Installation and Local Setup](#12-installation-and-local-setup)
14. [Environment Variables Reference](#13-environment-variables-reference)
15. [Razorpay Payment Integration Workflow](#14-razorpay-payment-integration-workflow)
16. [Project Directory Structure](#15-project-directory-structure)
17. [Visual Interface Gallery](#16-visual-interface-gallery)
18. [Testing and Verification](#17-testing-and-verification)
19. [Current Limitations & Future Enhancements](#18-current-limitations--future-enhancements)
20. [Project Impact & Engineering Significance](#19-project-impact--engineering-significance)
21. [Contributing](#20-contributing)
22. [License](#21-license)
23. [Author & Acknowledgments](#22-author--acknowledgments)

---

## 1. Project Overview

### Introduction
Agriculture serves as the backbone of the Indian economy, engaging over 50% of the national workforce while contributing significantly to food security and export revenues. However, the agricultural sector remains heavily challenged by structural fragmentation, informational asymmetries, unpredictable market prices, lack of rapid pathology diagnostics, and exploitative intermediary chains.

**AgroConnect 360** is an engineering response to these systemic challenges. Built as a high-performance, full-stack digital agriculture and commerce platform, AgroConnect 360 unifies diverse stakeholders into a single, cohesive digital ecosystem:

* **Farmers:** Cultivate, list produce directly, receive instant AI-powered leaf disease diagnostics, analyze historical and live mandi prices, forecast upcoming commodity price movements, plan seasonal crop cycles, and manage retail orders.
* **Consumers & Buyers:** Discover freshly harvested produce directly from certified local farmers, access transparent pricing, maintain shopping carts, and execute payments via Cash on Delivery (COD) or cryptographic Razorpay online checkout.
* **Agricultural Exporters:** Source high-grade produce in bulk directly from cultivating farmers, negotiate structured export RFQs (Requests for Quotation), manage cross-border export contracts with milestone release terms, monitor compliance certificates, and track logistics container shipments.
* **Platform Administrators:** Supervise user governance, audit platform operations, monitor dispute resolutions, review financial revenue throughput, moderate listings, track infrastructure health, and issue platform-wide emergency broadcasts.

### Key Differentiators
* **Elimination of Middlemen:** Direct farm-to-consumer and farm-to-exporter engagement with transparent pricing.
* **Multimodal Intelligence:** Incorporates Google Gemini Vision and Groq LLMs for agronomic pathology, alongside scikit-learn RandomForest models for price trend prediction.
* **Real-World APMC Integration:** Directly interfaces with Indian agricultural mandi datasets from [Data.gov.in](https://data.gov.in) and Agmarknet.
* **Enterprise Security:** Implements stateless JWT authentication, `bcryptjs` 10-round salted password hashing, server-side payment verification (`crypto.timingSafeEqual`), and role-based route protection.

---

## 2. Problem Statement

Smallholder farmers and agricultural participants in India operate within disjointed, opaque systems that introduce severe vulnerabilities at every stage of the cultivation-to-sales cycle:

1. **Fragmented Agricultural Information Systems:** Soil guidelines, market pricing, weather advisories, and procurement platforms exist in isolated silos or non-digitized physical mandi bulletin boards.
2. **Pathological Diagnostic Latency:** Plant diseases caused by fungi, bacteria, and viral agents spread rapidly across crops. Conventional diagnosis relies on scarce agricultural extension officers or trial-and-error chemical sprays, resulting in significant crop loss.
3. **Mandi Price Opacity:** Lack of consolidated, real-time access to Agricultural Produce Market Committee (APMC) arrival volumes, modal prices, and inter-district rate differentials leaves farmers vulnerable to lowball offers from village aggregators.
4. **Price Volatility Without Decision Support:** Agricultural commodities experience seasonal gluts and price crashes. Farmers lack predictive forecasting models to decide whether to harvest immediately, store produce, or transport goods to neighboring mandis.
5. **Weather Vulnerability:** Sudden precipitation, temperature spikes, or untimely frost cause severe yield destruction when farmers lack localized, actionable agricultural advisories tied to weather forecasts.
6. **Exploitative Intermediary Chains:** Multiple layers of brokers and commission agents capture up to 40–60% of consumer retail value while farmers bear all cultivation, labor, and climate risks.
7. **Complex Export Coordination:** Agricultural export requires strict compliance (phytosanitary certificates, APEDA registrations, certificate of origin), complex multi-tranche milestone payments, and container freight tracking that small and medium agricultural producers cannot navigate independently.
8. **Disconnected Commerce & Intelligence:** Most agricultural software provides *either* static informational content *or* generic e-commerce listings, without linking agronomic intelligence (weather, diagnosis, price forecasting) directly into transactional sales workflows.

---

## 3. Project Objectives

The primary engineering objectives accomplished in AgroConnect 360 include:

1. **Unified Multi-Stakeholder Architecture:** Engineer a modular web platform connecting Farmers, Buyers, Exporters, and Administrators with role-tailored dashboards and strict role-based access control (RBAC).
2. **Crop Lifecycle & Harvest Management:** Implement full CRUD operations for farmers to list crops, record acreage, specify harvest dates, categorize quality grades, track stock availability, and manage unit pricing.
3. **AI-Assisted Visual Pathology Engine:** Develop an automated leaf disease diagnostic pipeline integrating Google Gemini Vision (`@google/genai`) with Groq LLM fallbacks, returning identified diseases, confidence metrics, botanical causes, chemical treatments, and organic remedies.
4. **Consolidated APMC Mandi Intelligence:** Ingest, parse, and synchronize live and historical APMC market arrival data across Karnataka and national agricultural markets via government open data endpoints.
5. **Machine Learning Price Forecasting:** Train and serve scikit-learn RandomForest regression models on historical mandi datasets to forecast future commodity prices with confidence bands.
6. **Hyperlocal Weather Decision Engine:** Interface with OpenWeatherMap APIs to deliver temperature, humidity, precipitation risks, and automated seasonal farming advisories backed by a 15-minute caching mechanism.
7. **Algorithmic Smart Farm Planner:** Generate seasonal crop allocation recommendations, cost-benefit analyses, and yield estimations based on land acreage, soil profile, water source, and irrigation infrastructure.
8. **Direct Farm-to-Consumer Marketplace:** Construct an interactive marketplace featuring faceted search, category filtering, cart management, wishlist synchronization, and order status tracking.
9. **Dual-Channel Payment Architecture:** Support both Cash on Delivery (COD) and automated digital checkout via Razorpay with server-side HMAC-SHA256 signature verification.
10. **Structured Agricultural Export Management:** Create formal workflows for Exporters to issue RFQs, exchange counter-offers with cultivating farmers, establish milestone-based legal contracts, audit compliance documents, and update freight logistics.
11. **Platform Governance & Security Infrastructure:** Provide system administrators with real-time operational analytics, dispute arbitration, user account activation controls, system health diagnostics, and tamper-resistant audit logs.

---

## 4. Feature Comparison Table

| Platform Module | Core Implemented Capabilities | Supported Roles |
|---|---|---|
| **Authentication & Profiles** | Email/password login, bcrypt hashing, 7-day JWT, Cloudinary/upload avatar photos, 6-digit PIN, bio, preferred AI language, Profile Strength meter | All Roles |
| **Restricted Admin Access** | Dedicated `/admin/login` gate (`POST /api/auth/admin/login`), `ADMIN_EMAIL` allowlist enforcement, public registration & self-promotion blocked (`403`) | Admin (Authorized Only) |
| **Farmer Dashboard** | Unified light workspace, Recharts Monthly Income Pulse, Action Required & Low Stock Watch, APMC Market Watch, Upcoming Harvests, Recent Activity, Quick Actions | Farmer |
| **Crop Management & Income** | Create, edit, list, and delete crop batches with Cloudinary images, 6–8 month minimum harvest-window validation, Recharts monthly/crop/payment analytics | Farmer |
| **AI Disease Diagnosis** | Leaf image upload via Kindwise Crop Health API + Google Gemini Vision & Groq enrichment, disease confidence, organic & chemical treatments, health history | Farmer |
| **Multilingual AI Assistant** | Groq-powered farming, export, and buyer assistants supporting Auto Detect, English, and **12 Indian regional languages** in native scripts | Farmer, Buyer, Exporter |
| **Mandi Price Intelligence** | Live APMC rates, historical trend charts, district/market comparisons across a deduplicated catalog covering **28 Indian states + Delhi** | All Authenticated Roles |
| **ML Price Prediction** | RandomForest commodity forecasting (`predict_dynamic.py`), Recharts low-to-high trend visualizations, confidence intervals, harvest advisories | Farmer, Exporter |
| **Hyperlocal Weather & Planner** | 5-day OpenWeatherMap forecast (15-min cache), spray/irrigation advisories, strict validated Smart Farm Planner & Saved Plans | Farmer |
| **Buy Farm Inputs Store** | **162** farm input products across **14** categories, crop-aware recommendations (including mango), search, sorting, and cart checkout | Farmer |
| **Buyer Portal & Marketplace** | Light `#F8FAFC` / `#0284C7` marketplace UI, produce discovery, cart, wishlist, price alerts, inquiries, subscriptions, COD & Razorpay payments | Buyer (`user`) |
| **Mobile-First Responsiveness** | Adaptive mobile drawers, responsive tables, modals, forms, and Recharts across `320px` to `1440px+` viewports | All Roles |
| **Export Workflows & Logistics** | Bulk produce sourcing, RFQs & counter-offers, milestone contracts, compliance certificates (Phytosanitary/APEDA), container & cold-chain tracking | Exporter, Farmer, Admin |
| **Admin Governance Console** | User suspend/activate, global listings & orders oversight, financial analytics, dispute arbitration, system health diagnostics, broadcasts, immutable audit logs | Admin |

---

## 5. User Roles and Permissions

AgroConnect 360 enforces strict **Role-Based Access Control (RBAC)** across four active roles. 

> **Important Architectural Note:** Farmers directly cultivate and manage their own produce listings, buyers purchase directly on the marketplace, and exporters handle bulk cross-border sourcing. Role-switching controls (`Switch Role`) have been removed from all dashboards, and public self-registration permits only `farmer`, `user` (Buyer), and `exporter` roles. Admin accounts cannot be registered publicly or selected during onboarding — they are provisioned server-side and restricted via `ADMIN_EMAIL` allowlist enforcement and `/admin/login`.

| Role | Responsibilities | Key Implemented Features | Access & Authorization Level |
|---|---|---|---|
| 🌾 **Farmer** | Primary agricultural producer | Crop catalog management, leaf disease scans, mandi market intelligence, price predictions, Smart Farm Planner, retail order dispatch, export deal negotiation | Role: `farmer`<br>Guarded by `protect` middleware |
| 🛒 **User / Buyer** | Retail consumer & institutional buyer | Marketplace browsing, produce search, cart and wishlist management, checkout via COD or Razorpay, order status tracking, dispute filing | Role: `user`<br>Guarded by `protect` middleware |
| 🚢 **Exporter** | International trade & bulk procurement | Sourcing bulk produce, issuing Requests for Quotation (RFQs), counter-offer negotiations, export contract milestone tracking, compliance document submission, logistics container tracking | Role: `exporter`<br>Guarded by `protect` middleware |
| 👨‍💼 **Admin** | Platform governance & operations | Platform health monitoring, user account activation/deactivation, listing moderation, dispute arbitration, financial overview, audit log inspection, platform-wide emergency broadcasts | Role: `admin`<br>Guarded by `protect` + `adminOnly` |

---

## 6. System Architecture

AgroConnect 360 is built on a decoupled, three-tier micro-service-ready architecture. The React frontend interacts with the Node.js/Express backend exclusively over authenticated RESTful HTTP APIs.

```mermaid
flowchart TB
    subgraph ClientTier["Client Presentation Layer (React 19 + Vite)"]
        direction TB
        UI["Tailwind CSS + Lucide Icons Design System"]
        AuthContext["Auth State (Token & User in LocalStorage)"]
        
        subgraph Dashboards["Role-Tailored Workspaces"]
            FD["Farmer Dashboard"]
            BD["User / Buyer Dashboard"]
            ED["Exporter Dashboard"]
            AD["Admin Dashboard"]
        end
        
        PublicPages["Public Pages (Home, Login, Register, Market Trends)"]
    end

    subgraph APITier["Application API Layer (Node.js & Express 5)"]
        direction TB
        Router["Express REST Router (/api/*)"]
        
        subgraph Middleware["Security & Request Interceptors"]
            CORS["CORS Policy Guard"]
            JWT["JWT Auth Middleware (protect)"]
            RBAC["Role Guard (adminOnly)"]
            Multer["Multer File Buffer Uploader"]
            RawBody["Raw Body Parser (Webhook HMAC)"]
        end
        
        subgraph Controllers["Domain Business Logic Controllers"]
            AuthController["authController"]
            CropController["cropController"]
            OrderController["orderController"]
            PaymentController["paymentController"]
            DiagController["diagnosisController"]
            PriceController["priceController"]
            ExportController["exportController"]
            AdminController["adminController"]
            WeatherController["weatherController"]
            SmartFarmController["smartFarmController"]
        end
    end

    subgraph ServiceTier["Background Services & Integration Engines"]
        direction TB
        GeminiService["Google Gemini Vision API (@google/genai)"]
        GroqService["Groq AI Assistant SDK (LLaMA Engine)"]
        MLService["Python Dynamic RandomForest Prediction Subprocess"]
        MandiService["Data.gov.in / Agmarknet APMC Ingestion Engine"]
        WeatherService["OpenWeatherMap Historical & Current API"]
        PaymentGateway["Razorpay Node SDK (Order & Webhook HMAC)"]
        CloudStorage["Cloudinary Media Uploader API"]
        MailService["Nodemailer SMTP Transporter"]
    end

    subgraph DataTier["Persistence Layer"]
        MongoDB[("MongoDB Atlas Cloud Database")]
        Mongoose["Mongoose 9.8 ODM (Schemas, Indexes, Hooks)"]
    end

    %% Client to API Layer
    ClientTier -->|HTTPS REST JSON Requests| Router
    Router --> Middleware
    Middleware --> Controllers

    %% Controllers to Services & Data
    Controllers --> ServiceTier
    Controllers --> Mongoose
    Mongoose --> MongoDB

    %% Service External Connections
    GeminiService -.->|Image Analysis| CloudStorage
    MLService -.->|Dynamic Model Training| MongoDB
    PaymentController --> PaymentGateway
```

---

## 7. Major Workflow Diagrams

### A. Authentication & Session Management Workflow
AgroConnect 360 utilizes direct email and password authentication with salted `bcryptjs` hashing and stateless 7-day JSON Web Tokens.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Client
    participant Backend as Express API (/api/auth)
    participant DB as MongoDB Atlas

    User->>Frontend: Enter Name, Email, Password, Role
    Frontend->>Frontend: Validate email format, password length >= 8, match
    Frontend->>Backend: POST /register {name, email, password, role}
    Backend->>Backend: Reject 403 if role === 'admin' or reserved ADMIN_EMAIL
    Backend->>DB: Check if email exists
    DB-->>Backend: Email available
    Backend->>Backend: Generate salt & hash password (bcryptjs 10 rounds)
    Backend->>DB: User.create({name, email, password: hash, role})
    DB-->>Backend: Created User Document
    Backend-->>Frontend: 201 Created {success: true}
    Frontend->>User: Redirect to /login with success banner

    User->>Frontend: Enter Email & Password (/login or /admin/login)
    Frontend->>Backend: POST /login or POST /admin/login {email, password}
    Backend->>DB: User.findOne({email})
    DB-->>Backend: User Document
    Backend->>Backend: bcrypt.compare(password, user.password) & check isActive
    Backend->>Backend: On /admin/login: block regular users (403); enforce ADMIN_EMAIL allowlist
    Backend->>Backend: Generate JWT token (expiresIn: 7d)
    Backend->>DB: Update lastLogin timestamp
    Backend-->>Frontend: 200 OK {token, user: {id, name, email, role, avatar}}
    Frontend->>Frontend: Store token & user in LocalStorage
    Frontend->>User: Redirect to Role Dashboard (/farmer, /exporter, /admin, /user)
```

---

### B. Farmer-to-Buyer Marketplace & Order Workflow
Supports both Cash on Delivery (COD) and cryptographic online payment processing via Razorpay.

```mermaid
sequenceDiagram
    autonumber
    actor Buyer
    participant Client as React Marketplace UI
    participant API as Order & Payment API
    participant RZP as Razorpay Gateway
    participant DB as MongoDB Atlas
    actor Farmer

    Buyer->>Client: Browse crops & add items to Cart
    Buyer->>Client: Click Checkout & enter Shipping Address
    Buyer->>Client: Select Payment Method (COD or Razorpay)
    
    alt Cash on Delivery (COD)
        Client->>API: POST /api/orders {crops, shippingAddress, paymentMethod: 'cod'}
        API->>DB: Atomically check & deduct crop stock
        API->>DB: Create Order (paymentStatus: 'pending', orderStatus: 'confirmed')
        DB-->>API: Saved Order Document
        API-->>Client: 201 Created {order}
        Client->>Buyer: Display Order Confirmation
    else Razorpay Online Payment
        Client->>API: POST /api/orders {crops, shippingAddress, paymentMethod: 'razorpay'}
        API->>DB: Atomically deduct stock & create Order (paymentStatus: 'pending')
        API->>API: Calculate totalAmount from DB records (never trust client amount)
        API->>RZP: razorpay.orders.create({amount: totalAmount * 100, currency: 'INR'})
        RZP-->>API: Razorpay Order Object {id: rzp_order_id}
        API->>DB: Update Order with razorpayOrderId
        API-->>Client: Return {orderId, razorpayOrderId, amount, keyId}
        Client->>RZP: Launch Razorpay Modal with keyId & rzp_order_id
        Buyer->>RZP: Authorize payment via UPI / Card / NetBanking
        RZP-->>Client: Payment Response {razorpay_payment_id, razorpay_signature}
        Client->>API: POST /api/payment/verify {orderId, razorpay_payment_id, razorpay_signature}
        API->>API: HMAC-SHA256(orderId + "|" + paymentId, SECRET)
        API->>API: crypto.timingSafeEqual(computedSignature, receivedSignature)
        API->>DB: Update Order (paymentStatus: 'paid')
        API->>DB: Create Buyer & Farmer Notification
        API-->>Client: 200 OK {success: true}
        Client->>Buyer: Display Success Screen & Order Receipt
    end
    API->>Farmer: Send Order Notification to Farmer Dashboard
```

---

### C. AI Crop Disease Diagnosis Workflow
Integrates automated image acquisition, cloud CDN delivery, and dual-layer AI analysis using Google Gemini Vision and Groq fallback.

```mermaid
flowchart TD
    A["Farmer Takes Photo of Diseased Crop Leaf"] --> B["Upload Image via React Diagnosis Component"]
    B --> C["Client-side Validation (File Size & Image Format)"]
    C --> D["POST /api/diagnosis with FormData (Multer Buffer)"]
    D --> E["Upload Buffer to Cloudinary (agroconnect360/diagnosis)"]
    E --> F["Retrieve Secure Cloudinary CDN Image URL"]
    F --> G["Send Image Buffer + Prompt to Google Gemini Vision"]
    
    G -->|Successful Analysis| H["Extract Structured JSON: Disease, Symptoms, Remedies"]
    G -->|API Rate Limit or Busy 429/503| I["Trigger Automatic Retry / Groq Vision Fallback"]
    I --> H
    
    H --> J["Repair & Parse Truncated JSON Payload"]
    J --> K["Persist Diagnosis Record to MongoDB Atlas"]
    K --> L["Return Diagnosis Result to Farmer UI"]
    L --> M["Display Disease Name, Confidence Score, Chemical Spray & Organic Remedies"]
```

---

### D. Market Intelligence & Price Forecasting Workflow
Ingests real APMC mandi arrival records and serves dynamic machine learning regression models for price movement forecasting.

```mermaid
flowchart LR
    subgraph DataIngestion["Data Ingestion & Catalog"]
        GovData["Data.gov.in / Agmarknet API"] -->|Sync Service| Catalog["Mandi Catalog DB"]
        Catalog --> States["States, Districts & Mandis"]
    end

    subgraph UserRequest["Farmer Market Intelligence Request"]
        Select["Select State, District, Mandi, Commodity"] --> Trigger["GET /api/prices/predict-dynamic"]
    end

    subgraph MLPipeline["Machine Learning Execution Engine"]
        Trigger --> CheckCache{"Cached Model<br/>Available?"}
        CheckCache -->|Yes| Predict["Execute predict_dynamic.py"]
        CheckCache -->|No| FetchHist["Fetch Historical Mandi Records"]
        FetchHist --> Train["Execute train_dynamic_model.py"]
        Train --> SaveModel["Save Joblib Model to ml/models/"]
        SaveModel --> Predict
        Predict --> Output["Forecast Next Week Price, Min/Max Band, Trend"]
    end

    subgraph Visualization["UI Presentation Layer"]
        Output --> Render["Render Dynamic Recharts Graphs & Advisory"]
    end
```

---

### E. Agricultural Export Workflow
Facilitates direct farmer-to-exporter contract packaging, milestone payments, and regulatory compliance document audits.

```mermaid
sequenceDiagram
    autonumber
    actor Farmer
    participant Platform as AgroConnect 360 Export Engine
    actor Exporter
    actor Admin

    Farmer->>Platform: Mark Listed Crop as "Available for Export"
    Exporter->>Platform: Search International Produce & Issue RFQ / Interest
    Platform->>Farmer: Deliver Export Interest Notification
    Farmer->>Platform: Submit Counter-Offer (Price per Quintal, Lead Time)
    Exporter->>Platform: Review & Confirm Deal Terms
    Platform->>Platform: Generate ExportContract Document
    Exporter->>Platform: Upload Compliance Docs (Phytosanitary, APEDA, Lab Certificate)
    Admin->>Platform: Audit & Approve Compliance Certificates
    Exporter->>Platform: Update Logistics (Container ID, Vessel, Port of Departure)
    Exporter->>Platform: Mark Milestone 1 Paid (Advance Deposit)
    Farmer->>Platform: Dispatch Goods to Cold-Chain Facility
    Exporter->>Platform: Mark Milestone 2 Paid (Port Loading)
    Platform->>Admin: Record Export Volume & Audit Trail
```

---

### F. Administration & Governance Workflow
Provides complete observability and audit controls over platform users, listings, disputes, and infrastructure health.

```mermaid
flowchart TD
    Admin["Authorized System Administrator"] --> Auth["Sign in via /admin/login (POST /api/auth/admin/login)"]
    Auth --> AllowCheck["Verify role === 'admin' & ADMIN_EMAIL Allowlist"]
    AllowCheck --> AdminGuard["protect + adminOnly Middleware Guard"]
    AdminGuard --> AD["Admin Dashboard Overview"]
    
    AD --> M1["User Management: Activate / Deactivate Accounts"]
    AD --> M2["Listings & Orders: Moderate Crops & Orders"]
    AD --> M3["Dispute Resolution: Arbitrate Buyer-Farmer Order Conflicts"]
    AD --> M4["Financial Monitoring: Review Platform Revenue & Transaction Volumes"]
    AD --> M5["System Diagnostics: Monitor MongoDB Uptime, RAM, Node Process"]
    AD --> M6["Broadcast Center: Dispatch Platform-Wide Push Notifications"]
    
    M1 & M2 & M3 & M6 --> AuditLog[("AuditLog Collection in MongoDB Atlas")]
```

---

## 8. Technology Stack

AgroConnect 360 utilizes modern, production-grade open-source technologies selected for performance, type safety, and scalability.

| Architectural Layer | Technology | Version | Purpose & Implementation Details |
|---|---|---|---|
| **Frontend Framework** | React | `^19.2.7` | Component-driven user interface architecture |
| **Build Tooling & Dev Server** | Vite | `^8.1.1` | Lightning-fast HMR and optimized production bundling |
| **Routing & Navigation** | React Router DOM | `^7.18.1` | Declarative client-side routing, protected routes, and redirects |
| **Styling & CSS Architecture** | Vanilla CSS + Tailwind CSS | `^4.3.3` | Clean custom CSS tokens, modern light theme (`#f8fafc`), responsive layouts |
| **Icons & Typography** | Lucide React | `^1.25.0` | High-fidelity UI iconography across navigation and status indicators |
| **Data Visualization** | Recharts | `^3.10.1` | Interactive commodity price charts and historical trend visualizations |
| **Backend Runtime** | Node.js | `>= 18.0.0` | Asynchronous, event-driven JavaScript server environment |
| **HTTP Server Framework** | Express.js | `^5.2.1` | RESTful routing, custom middleware pipelines, and API handling |
| **Database & Persistence** | MongoDB Atlas | Cloud Cluster | NoSQL document database storing users, crops, orders, and audits |
| **Object Data Modeling (ODM)** | Mongoose | `^9.8.0` | Schema definitions, validation rules, indexes, and relationship population |
| **Authentication & Tokens** | JSON Web Token (jsonwebtoken) | `^9.0.3` | Cryptographically signed, stateless authentication tokens (7-day validity) |
| **Password Hashing** | bcryptjs | `^3.0.3` | One-way 10-round salted password hashing preventing credential leaks |
| **Artificial Intelligence (Vision)** | Kindwise Crop Health + Gemini (`@google/genai`) | `^2.13.0` | Automated visual analysis of crop leaf disease photographs with agronomic enrichment |
| **Artificial Intelligence (LLM)** | Groq SDK (`groq-sdk`) | `^1.5.0` | Low-latency LLaMA inference for 12-language regional Indian agricultural & trade assistants |
| **Machine Learning Core** | Python (scikit-learn) | `>= 1.3.0` | RandomForest regression models for dynamic agricultural price prediction |
| **Data Science Libraries** | pandas, numpy, joblib | `>= 2.0.0` | Mandi data manipulation, feature extraction, and model serialization |
| **Payment Gateway** | Razorpay Node.js SDK | `^2.9.8` | Order creation, payment verification, and webhook handling |
| **Cloud Media Storage** | Cloudinary SDK | `^2.10.0` | Cloud-hosted CDN storage for crop produce photos, diagnosis leaves, and user avatars |
| **Multipart File Uploads** | Multer | `^2.2.0` | In-memory buffer streaming for images before secure Cloudinary dispatch |
| **Weather API** | OpenWeatherMap API | v2.5 | Hyperlocal real-time temperature, humidity, rainfall, and 5-day forecasts |
| **Agricultural Mandi Data** | Data.gov.in / Agmarknet | Open API | Real-time APMC wholesale arrival rates, minimum, maximum, and modal prices |
| **Email Transporter** | Nodemailer | `^10.1.7` | SMTP transport layer for system notifications and alerts |
| **Testing & Quality** | Jest, Supertest, `node --test`, oxlint | `30.5` / `7.3` / `1.71` | 164 backend API/RBAC tests, 28 frontend unit tests, static linting |
| **Containers** | Docker & Nginx | Compose v2 | Multi-stage backend + static Nginx frontend containers (`docker-compose.yml`) |

---

## 9. Database Design & Data Models

AgroConnect 360 models its entities using Mongoose schemas on MongoDB Atlas with appropriate indexes for rapid querying.

### Entity Model Directory

| Entity Model | File Path | Functional Purpose & Key Fields |
|---|---|---|
| `User` | `backend/models/User.js` | User identities, authentication credentials (`password` hash), role (`farmer`, `user`, `exporter`, `admin`), farm metadata |
| `Crop` | `backend/models/Crop.js` | Produce listed by farmers: name, category, price per unit, available quantity, location, images, status (`listed`, `sold`) |
| `Order` | `backend/models/Order.js` | E-commerce orders between buyers and farmers: crops array, total amount, shipping address, payment method (`cod`, `razorpay`), status |
| `Diagnosis` | `backend/models/Diagnosis.js` | Visual AI crop leaf disease analysis records: image URL, detected disease, confidence, symptoms, organic & chemical remedies |
| `MarketPrice` | `backend/models/MarketPrice.js` | Consolidated APMC mandi records: state, district, market, commodity, arrival date, min, max, and modal prices |
| `MandiCatalog` | `backend/models/MandiCatalog.js` | Normalized master catalog of Indian states, districts, APMC markets, and tracked agricultural commodities |
| `MandiCatalogSyncStatus` | `backend/models/MandiCatalogSyncStatus.js` | Operational audit record tracking background synchronization jobs for government mandi datasets |
| `SmartFarmPlan` | `backend/models/SmartFarmPlan.js` | Multi-factor agronomic recommendations: farm size, soil type, irrigation type, crop allocation, projected yield & revenue |
| `Notification` | `backend/models/Notification.js` | In-app notification messages: recipient ID, event type (`order`, `payment`, `export`), title, message, read flag |
| `Dispute` | `backend/models/Dispute.js` | Order conflict arbitration: complainant, respondent, order reference, reason, evidence, resolution status |
| `AuditLog` | `backend/models/AuditLog.js` | Immutable administrative audit log: admin actor, action category, target entity, metadata payload, IP address |
| `ExportInterest` | `backend/models/ExportInterest.js` | Formal expressions of interest between exporters and farmers: proposed quantities, initial offer, counter-offers, deal status |
| `ExportRFQ` | `backend/models/ExportRFQ.js` | Exporter Requests for Quotation: target crop, required tonnage, destination port, packaging requirements, max price |
| `ExportContract` | `backend/models/ExportContract.js` | Legally binding agricultural export contracts: contractual terms, milestone payments, delivery timeline, completion status |
| `ComplianceDoc` | `backend/models/ComplianceDoc.js` | International regulatory export compliance documents: document type (Phytosanitary, APEDA, Origin), file URL, verification status |
| `ExportShipment` | `backend/models/ExportShipment.js` | Cross-border logistics tracking: container number, shipping line, origin port, destination port, transit stages |
| `InputOrder` | `backend/models/InputOrder.js` | Orders placed by farmers for agricultural inputs (seeds, biological fertilizers, tools, equipment) |
| `Subscription` | `backend/models/Subscription.js` | Model defining farm-box delivery plans, recurring schedules, and subscription states |

### Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ CROP : "cultivates & lists"
    USER ||--o{ ORDER : "places (as Buyer)"
    USER ||--o{ ORDER : "fulfills (as Farmer)"
    USER ||--o{ DIAGNOSIS : "scans crop leaves"
    USER ||--o{ SMART_FARM_PLAN : "generates plan"
    USER ||--o{ NOTIFICATION : "receives alerts"
    USER ||--o{ AUDIT_LOG : "executes (as Admin)"
    USER ||--o{ DISPUTE : "raises or resolves"
    
    CROP ||--o{ ORDER : "included in line items"
    ORDER ||--o{ DISPUTE : "referenced by conflict"
    
    USER ||--o{ EXPORT_INTEREST : "initiates (as Exporter)"
    USER ||--o{ EXPORT_INTEREST : "receives (as Farmer)"
    EXPORT_INTEREST ||--o{ EXPORT_CONTRACT : "formalized into"
    EXPORT_CONTRACT ||--o{ EXPORT_SHIPMENT : "fulfilled via"
    EXPORT_CONTRACT ||--o{ COMPLIANCE_DOC : "verified by"
    
    USER {
        ObjectId _id PK
        string email UK
        string password "bcrypt hash"
        string name
        string role "farmer|user|exporter|admin"
        boolean isActive
        boolean profileCompleted
        date lastLogin
    }

    CROP {
        ObjectId _id PK
        ObjectId farmer FK
        string name
        string category
        number price
        number quantity
        string unit
        string status "listed|sold|growing"
    }

    ORDER {
        ObjectId _id PK
        ObjectId buyer FK
        array items
        number totalAmount
        string paymentMethod "cod|razorpay"
        string paymentStatus "pending|paid|failed"
        string orderStatus "pending|confirmed|shipped|delivered"
        string razorpayOrderId
    }

    DIAGNOSIS {
        ObjectId _id PK
        ObjectId farmer FK
        string cropName
        string imageUrl
        string diseaseName
        number confidenceScore
        array remedies
    }
```

---

## 10. RESTful API Documentation

All API endpoints are prefixed with `/api` and strictly validate request headers. Endpoints marked **Protected** require a valid Bearer token in the `Authorization` header: `Bearer <jwt_token>`.

### Authentication Endpoints (`/api/auth`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user (`Farmer`, `User/Buyer`, `Exporter`); blocks `admin` & reserved `ADMIN_EMAIL` (`403`) | Public |
| `POST` | `/api/auth/login` | Authenticate user credentials & issue 7-day JWT (enforces `ADMIN_EMAIL` allowlist for admins) | Public |
| `POST` | `/api/auth/admin/login` | Restricted Admin Portal sign-in; rejects non-admin accounts and unauthorized emails (`403`) | Admin (Authorized Only) |
| `GET` | `/api/auth/me` | Retrieve profile of the currently authenticated user | Protected |

### User Profile & Farm Details (`/api/profile`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `GET` | `/api/profile/me` | Retrieve full profile details of current user | Protected |
| `PUT` | `/api/profile/me` | Update profile info (`name`, `phone`, `district`, `state`, `pincode`, `bio`, `preferredLanguage`) | Protected |
| `PUT` | `/api/profile/complete` | Complete onboarding profile (`farmer`, `user`, `exporter`; blocks `admin` escalation with `403`) | Protected |
| `POST` | `/api/profile/avatar` | Upload & store user profile photo (Cloudinary or validated image fallback) | Protected |
| `DELETE` | `/api/profile/avatar` | Remove the current user profile avatar | Protected |
| `GET` | `/api/profile/farm` | Fetch farm-specific configurations (acreage, soil type, irrigation, previous crop) | Protected (Farmer) |
| `PUT` | `/api/profile/farm` | Update farm landholding, irrigation, and season parameters | Protected (Farmer) |

### Farmer Analytics, Smart Planner & AI Assistant (`/api/farmer` & `/api/assistant`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `GET` | `/api/farmer/analytics` | Fetch farmer crop, order, and revenue analytics | Protected (Farmer) |
| `GET` | `/api/farmer/notifications` | Fetch farmer alerts and unread counters | Protected (Farmer) |
| `POST` | `/api/farmer/smart-farm-plan` | Generate validated AI seasonal farm plan & revenue projections | Protected (Farmer) |
| `GET` | `/api/farmer/smart-farm-plans` | Retrieve saved Smart Farm Plans | Protected (Farmer) |
| `POST` | `/api/assistant/chat` | Conversational AI assistant with 12-language Indian regional script support | Protected |

### Crop Management (`/api/crops`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `GET` | `/api/crops` | Retrieve all public active crop listings for marketplace | Public |
| `GET` | `/api/crops/my` | Retrieve crops listed specifically by logged-in farmer | Protected (Farmer) |
| `GET` | `/api/crops/:id` | Retrieve detailed metadata for a specific crop batch | Public |
| `POST` | `/api/crops` | Create new crop listing (supports Cloudinary image upload) | Protected (Farmer) |
| `PUT` | `/api/crops/:id` | Update crop pricing, quantity, description, or status | Protected (Farmer) |
| `DELETE`| `/api/crops/:id` | Permanently remove a crop listing owned by farmer | Protected (Farmer) |

### Marketplace Orders (`/api/orders`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `POST` | `/api/orders` | Place a new marketplace order with stock deduction | Protected (Buyer) |
| `GET` | `/api/orders/buyer` | Retrieve list of orders placed by authenticated buyer | Protected (Buyer) |
| `GET` | `/api/orders/farmer` | Retrieve sales orders received by cultivating farmer | Protected (Farmer) |
| `GET` | `/api/orders/farmer/income` | Calculate aggregate income metrics for farmer | Protected (Farmer) |
| `GET` | `/api/orders/farmer/dashboard-stats` | Fetch sales summary and incoming order metrics | Protected (Farmer) |
| `PATCH`| `/api/orders/farmer/:id/status` | Update fulfillment state (`confirmed`, `shipped`, `delivered`) | Protected (Farmer) |

### Razorpay Payment Processing (`/api/payment`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `POST` | `/api/payment/create-order` | Generate Razorpay order ID using verified DB amount | Protected (Buyer) |
| `POST` | `/api/payment/verify` | Verify cryptographic HMAC-SHA256 signature and mark order paid | Protected (Buyer) |
| `POST` | `/api/payment/retry/:orderId` | Initiate fresh payment attempt for pending/failed order | Protected (Buyer) |
| `POST` | `/api/payment/webhook` | Asynchronous webhook notification processor (Raw Body HMAC) | Public (Razorpay Server) |

### Market Prices & Mandi Catalog (`/api/prices`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `GET` | `/api/prices/live` | Fetch real-time APMC mandi prices by state and commodity | Protected |
| `GET` | `/api/prices/history` | Retrieve historical price time-series records for charting | Protected |
| `POST` | `/api/prices/history/sync` | Trigger synchronization job against Data.gov.in datasets | Protected |
| `GET` | `/api/prices/predict-dynamic` | Execute dynamic RandomForest price prediction model | Protected |
| `GET` | `/api/prices/district-insights`| Compare prices across mandis within a specific district | Protected |
| `GET` | `/api/prices/market-trends` | Generate commodity price trend analysis and averages | Protected |
| `GET` | `/api/prices/catalog/states` | Fetch list of Indian states with active mandi coverage | Protected |
| `GET` | `/api/prices/catalog/commodities`| Fetch list of tracked agricultural commodities | Protected |

### AI Disease Diagnosis (`/api/diagnosis`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `POST` | `/api/diagnosis` | Upload leaf image buffer to Gemini Vision for diagnosis | Protected (Farmer) |
| `GET` | `/api/diagnosis/my` | Fetch diagnosis history and past pathology treatments | Protected (Farmer) |
| `DELETE`| `/api/diagnosis/:id` | Delete diagnosis record and remedy history | Protected (Farmer) |

### Hyperlocal Weather (`/api/weather`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `GET` | `/api/weather` | Fetch current weather metrics and farming advisories | Protected |
| `GET` | `/api/weather/forecast`| Fetch 5-day weather forecast parameters | Protected |

### Agricultural Export Management (`/api/export` & `/api/exporter`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `GET` | `/api/export/listings` | Fetch agricultural produce designated for international export | Protected |
| `POST` | `/api/export/interests` | Submit formal expression of interest on export produce | Protected (Exporter) |
| `PATCH`| `/api/export/interests/:id/counter` | Farmer counter-offers price/quantity terms to exporter | Protected (Farmer) |
| `PATCH`| `/api/export/interests/:id/confirm` | Finalize export transaction terms | Protected (Farmer/Exporter) |
| `GET` | `/api/exporter/shipments` | Track status of export containers and freight logistics | Protected (Exporter) |
| `POST` | `/api/exporter/shipments` | Create new container shipment logistics tracking entry | Protected (Exporter) |
| `GET` | `/api/contracts` | Fetch legal contracts and milestone disbursement states | Protected (Exporter/Farmer) |
| `GET` | `/api/compliance` | List and review phytosanitary and export compliance docs | Protected (Exporter/Admin) |

### Administration Operations (`/api/admin`)
| Method | Endpoint | Description | Access Level |
|---|---|---|---|
| `GET` | `/api/admin/stats` | Platform-wide macro KPIs: users, volume, orders, crops | Protected (Admin) |
| `GET` | `/api/admin/users` | List platform users with role filters and pagination | Protected (Admin) |
| `PATCH`| `/api/admin/users/:id/status` | Activate or deactivate user access credentials | Protected (Admin) |
| `GET` | `/api/admin/crops` | Moderate global crop listings with dynamic serial numbering | Protected (Admin) |
| `DELETE`| `/api/admin/crops/:id` | Administratively remove fraudulent or invalid listings | Protected (Admin) |
| `GET` | `/api/admin/disputes` | List active order disputes requiring administrative arbitration | Protected (Admin) |
| `PATCH`| `/api/admin/disputes/:id/status`| Resolve dispute, release funds or record settlement | Protected (Admin) |
| `GET` | `/api/admin/audit-logs` | Retrieve chronological, immutable platform audit logs | Protected (Admin) |
| `POST` | `/api/admin/broadcast` | Broadcast emergency agricultural announcement to platform users | Protected (Admin) |
| `GET` | `/api/admin/system/health` | Check live operational diagnostics of backend and database | Protected (Admin) |

---

## 11. Security Architecture & Implementation

AgroConnect 360 enforces defense-in-depth principles across the application lifecycle:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        SECURITY INVARIANTS                             │
├────────────────────────────────┬───────────────────────────────────────┤
│ 1. Password Protection         │ Salted one-way hash via bcryptjs      │
│ 2. Stateless Authentication    │ Signed JWT with 7-day expiration      │
│ 3. Role-Based Authorization    │ protect & adminOnly middleware        │
│ 4. Payment Integrity           │ DB-enforced order totals; no client $ │
│ 5. Signature Verification      │ HMAC-SHA256 via timingSafeEqual       │
│ 6. Replay & Double-Charge Guard│ Idempotent payment confirmation check │
│ 7. File Upload Safety          │ Memory buffer stream to Cloudinary    │
│ 8. Auditability                │ Automated AuditLog tracking for Admin │
└────────────────────────────────┴───────────────────────────────────────┘
```

1. **Cryptographic Password Storage:** Passwords are never stored in plaintext. Passwords must be at least 8 characters long and are hashed using `bcryptjs` with 10 salt rounds before persisting to MongoDB.
2. **Stateless JWT Authorization:** API routes extract bearer tokens from the HTTP `Authorization` header (`Bearer <token>`). Tokens are signed using `process.env.JWT_SECRET` and contain minimal payload data (`userId`, `role`).
3. **Role Authorization & Restricted Admin Portal:** Sensitive administrative operations require authentication (`protect`) and `adminOnly` verification (`req.user.role === 'admin'` AND matching `ADMIN_EMAIL` allowlist when configured), terminating unauthorized requests with `403 Forbidden`. Public self-registration (`/register`), reserved admin emails, `/select-role`, `/api/profile/complete`, and regular user logins on `/admin/login` (`POST /api/auth/admin/login`) cannot grant or enter admin access.
4. **Server-Enforced Payment Amounts:** When creating a Razorpay order, the transaction amount is calculated strictly from database crop records (`crop.price * quantity`). The frontend client cannot dictate or tamper with prices.
5. **Constant-Time Cryptographic Comparison:** Payment signatures are verified using `crypto.timingSafeEqual(Buffer.from(computed), Buffer.from(received))` to prevent timing attacks against cryptographic signature verification.
6. **No Secret Leakage:** `RAZORPAY_KEY_SECRET`, `JWT_SECRET`, and MongoDB connection strings exist exclusively on the server. The frontend client is provided only with public keys (`RAZORPAY_KEY_ID`).
7. **Safe Image Buffering:** Uploaded crop and disease images are handled in RAM via `multer.memoryStorage()` and streamed directly into Cloudinary over TLS, eliminating arbitrary local filesystem execution vulnerabilities.

---

## 12. Installation and Local Setup

Follow this step-by-step guide to run AgroConnect 360 locally on Windows, macOS, or Linux.

### Prerequisites
* **Node.js:** v18.0.0 or higher ([Download Node.js](https://nodejs.org/))
* **npm:** v9.0.0 or higher
* **Python:** v3.10 or higher with `pip` ([Download Python](https://www.python.org/))
* **MongoDB:** Active MongoDB Atlas connection URI or local MongoDB instance (v6.0+)
* **Git:** Installed and available on system PATH

---

### Step 1: Clone the Repository
```bash
git clone https://github.com/AjayKumarKR07/agroconnect-360.git
cd agroconnect-360
```

---

### Step 2: Backend Setup & Dependency Installation
Open a terminal in the project root:

```bash
cd backend
npm install
```

Create and configure your backend environment file:
```bash
cp .env.example .env
```
*(On Windows PowerShell, run: `Copy-Item .env.example .env`)*

Open `backend/.env` in your text editor and fill in your connection details (see [Environment Variables Reference](#13-environment-variables-reference)).

To provision the restricted Admin account defined by `ADMIN_EMAIL` and `ADMIN_PASSWORD` in MongoDB:
```bash
npm run seed:admin
```

Start the backend development server:
```bash
npm run dev
```
*The backend server will initialize on `http://localhost:5000` with nodemon auto-reload.*

#### Optional: Run with Docker Compose
Ensure `backend/.env` is configured, then build and launch both containers from the project root:
```bash
docker compose up --build
```
- Backend API: `http://localhost:5000` (health check `/api/health`)
- Frontend UI (Nginx): `http://localhost:8080`

---

### Step 3: Frontend Setup & Dependency Installation
Open a second terminal window in the project root:

```bash
cd frontend
npm install
```

Create your frontend environment configuration file:
```bash
# In frontend directory
echo VITE_API_URL=http://localhost:5000 > .env
```

Start the Vite development server:
```bash
npm run dev
```
*The frontend application will compile and launch on `http://localhost:5173`.*

---

### Step 4: Python Machine Learning Environment Setup (Optional for Price Predictions)
Open a third terminal window for the ML sub-service:

```bash
cd ml

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux / macOS:
source venv/bin/activate

# Install requirements
pip install -r requirements.txt
```

Verify dynamic price prediction execution:
```bash
python predict_dynamic.py --state Karnataka --district Kolar --market Bangarpet --commodity Tomato
```

---

### Step 5: Verify Application Health
1. Open your browser and navigate to `http://localhost:5173`.
2. Register a Farmer, Buyer, or Exporter account (`/register`) and sign in (`/login`).
3. Authorized administrators can sign in at the restricted Admin Portal (`/admin/login`) after running `npm run seed:admin` — public users and self-registration are blocked.
4. Verify backend liveness at `http://localhost:5000/api/health` (and readiness at `/api/ready`).

---

## 13. Environment Variables Reference

Create a `.env` file in the `backend/` directory using [backend/.env.example](backend/.env.example):

| Environment Variable | Description | Required? | Default / Example Value |
|---|---|---|---|
| `PORT` | Local port for Express API server | Required | `5000` |
| `NODE_ENV` | Runtime environment mode (`development` or `production`) | Optional | `development` |
| `MONGO_URI` | MongoDB Atlas or local connection string | **Required** | `mongodb+srv://<user>:<pwd>@cluster.mongodb.net` |
| `JWT_SECRET` | Cryptographic secret string used to sign JSON Web Tokens | **Required** | `your_64_byte_random_hex_secret` |
| `ADMIN_EMAIL` | Authorized administrator email allowlist (comma-separated for multiple) | Recommended | `admin@example.com` |
| `ADMIN_PASSWORD` | Initial password (min 8 chars) used by `npm run seed:admin` & bootstrap | Recommended | `change_this_strong_password` |
| `ADMIN_NAME` | Display name for the bootstrapped administrator | Optional | `System Administrator` |
| `CORS_ORIGIN` | Allowed production frontend origin(s), comma-separated | Production | `https://agroconnect-360.vercel.app` |
| `CLOUDINARY_CLOUD_NAME`| Cloudinary account name for media uploads | **Required** | `your_cloudinary_cloud_name` |
| `CLOUDINARY_API_KEY` | Cloudinary public API key | **Required** | `your_cloudinary_api_key` |
| `CLOUDINARY_API_SECRET`| Cloudinary private API secret | **Required** | `your_cloudinary_api_secret` |
| `KINDWISE_API_KEY` | Kindwise Crop Health primary disease recognition key | Optional | `your_kindwise_api_key` |
| `KINDWISE_BASE_URL` | Kindwise Crop Health API endpoint URL | Optional | `https://crop.kindwise.com/api/v1` |
| `GEMINI_API_KEY` | Google AI Studio API key for Gemini Vision diagnosis & enrichment | **Required** | `AIzaSy...` |
| `GROQ_API_KEY` | Groq API key for multilingual AI chat & Smart Farm Planner | Optional | `gsk_...` |
| `OPENWEATHER_API_KEY` | OpenWeatherMap API key for weather data and advisories | **Required** | `your_openweather_api_key` |
| `DATA_GOV_API_KEY` | Data.gov.in API key for APMC Mandi price records | Optional | `your_datagov_api_key` |
| `DATA_GOV_RESOURCE_ID` | Dataset resource identifier on Data.gov.in | Optional | `9ef84268-d588-465a-a308-a864a43d0070` |
| `RAZORPAY_KEY_ID` | Razorpay public key identifier (Test or Live) | **Required** | `rzp_test_...` |
| `RAZORPAY_KEY_SECRET` | Razorpay private key secret (Never send to client) | **Required** | `your_razorpay_secret` |
| `RAZORPAY_WEBHOOK_SECRET` | Webhook secret for asynchronous signature verification | Optional | `your_webhook_secret` |
| `EMAIL_USER` | Gmail SMTP email address for system alerts | Optional | `alerts@agroconnect.org` |
| `EMAIL_APP_PASSWORD` | Gmail App Password (16 characters) | Optional | `xxxx xxxx xxxx xxxx` |

### Frontend `.env` Reference
Located in `frontend/.env`:
```env
VITE_API_URL=http://localhost:5000
```

> ⚠️ **Security Warning:** Never commit `.env` files or credentials to GitHub. Both `backend/.env` and `frontend/.env` are listed in `.gitignore`.

---

## 14. Razorpay Payment Integration Workflow

AgroConnect 360 incorporates a hardened **Razorpay Payment Gateway** flow for marketplace order transactions:

```
[Buyer Cart] ──> [Create Order in DB] ──> [Calculate Amount from DB Crops]
                                                        │
[Update Order Paid] <── [HMAC Signature Verified] <── [Razorpay Checkout Modal]
```

### 1. Server-Side Amount Integrity
The application enforces strict server-side validation. When a buyer initiates checkout:
* The backend queries the referenced `Crop` documents in MongoDB.
* The backend computes `totalAmount = sum(item.price * item.quantity)`.
* The calculated total is converted to paise (`totalAmount * 100`) and submitted to `razorpay.orders.create()`.
* **The frontend client never has the authority to specify order pricing.**

### 2. Client-Side Checkout Experience
* The frontend receives the verified `razorpayOrderId`, `amount`, and public `RAZORPAY_KEY_ID`.
* The official Razorpay JavaScript checkout modal is invoked.
* Supported consumer payment rails: **UPI (Google Pay, PhonePe, Paytm), Debit Cards, Credit Cards, Net Banking, and Digital Wallets**.

### 3. Cryptographic Signature Verification
Upon payment completion, Razorpay returns:
* `razorpay_payment_id`
* `razorpay_order_id`
* `razorpay_signature`

The backend verifies the authenticity of the transaction:
```javascript
const body = order.razorpayOrderId + "|" + razorpay_payment_id;
const expectedSignature = crypto
  .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
  .update(body.toString())
  .digest("hex");

const isAuthentic = crypto.timingSafeEqual(
  Buffer.from(expectedSignature),
  Buffer.from(razorpay_signature)
);
```

### 4. Idempotent Retry Architecture
If a buyer encounters a network timeout, insufficient bank balance, or accidental modal dismissal:
* The order remains in MongoDB with `paymentStatus: 'pending'`.
* The buyer can visit **My Orders** and click **Retry Payment**.
* The server verifies the order is eligible for retry (not cancelled, not delivered, not already paid).
* A fresh Razorpay payment order is generated against the **existing database order**.
* **Stock is not deducted a second time**, preventing inventory corruption.

---

## 15. Project Directory Structure

```text
AgroConnect-360/
├── backend/
│   ├── config/
│   │   ├── cloudinary.js          # Cloudinary CDN credentials and configuration
│   │   └── db.js                  # MongoDB Atlas Mongoose connection setup
│   ├── controllers/
│   │   ├── adminController.js     # Admin oversight, users, health, audits
│   │   ├── authController.js      # Password registration, login, JWT issuance
│   │   ├── complianceController.js# International export certificate verification
│   │   ├── contractController.js  # Export legal contract and milestone management
│   │   ├── cropController.js      # Farmer crop listings CRUD operations
│   │   ├── diagnosisController.js # AI plant disease diagnosis handler
│   │   ├── disputeController.js   # Order dispute arbitration logic
│   │   ├── exportController.js    # Export produce listings, RFQs, counter-offers
│   │   ├── exporterController.js  # Exporter logistics and container tracking
│   │   ├── farmerController.js    # Farmer income stats and notifications
│   │   ├── orderController.js     # Marketplace orders and atomic stock deduction
│   │   ├── paymentController.js   # Razorpay order creation, signature verification, retry
│   │   ├── priceController.js     # APMC mandi rates, historical trends, prediction
│   │   ├── profileController.js   # User profiles and farm soil/landholding details
│   │   ├── smartFarmController.js # Multi-factor agronomic seasonal planner
│   │   └── weatherController.js   # OpenWeatherMap integration with 15-min cache
│   ├── middleware/
│   │   ├── authMiddleware.js      # JWT verification (protect) and adminOnly guard
│   │   └── uploadMiddleware.js    # Multer in-memory image buffer handler
│   ├── models/
│   │   ├── AuditLog.js            # Immutable administrator activity record
│   │   ├── ComplianceDoc.js       # Phytosanitary & APEDA export certificates
│   │   ├── Crop.js                # Agricultural produce listing schema
│   │   ├── Diagnosis.js           # AI crop leaf pathology diagnostic records
│   │   ├── Dispute.js             # Order dispute and arbitration schema
│   │   ├── ExportContract.js      # Export contract and milestone milestones
│   │   ├── ExportInterest.js      # Exporter expressions of interest & counter-offers
│   │   ├── ExportRFQ.js           # Exporter Requests for Quotation
│   │   ├── ExportShipment.js      # Export freight container logistics tracking
│   │   ├── MarketPrice.js         # APMC historical and live mandi prices
│   │   ├── MandiCatalog.js        # Master catalog of Indian states & mandis
│   │   ├── Notification.js        # In-app role notifications and broadcasts
│   │   ├── Order.js               # E-commerce marketplace orders and payments
│   │   ├── SmartFarmPlan.js       # Algorithmic farm seasonal plan records
│   │   ├── Subscription.js        # Recurring farm-box subscription schema
│   │   └── User.js                # User profiles, salted password hashes, roles
│   ├── routes/                    # Express REST route definitions (/api/*)
│   ├── scripts/
│   │   └── seedAdmin.js           # Authorized Admin provisioner (`npm run seed:admin`)
│   ├── services/
│   │   ├── dynamicPredictionService.js # Python ML model invocation bridge
│   │   ├── emailService.js        # Nodemailer SMTP email dispatch
│   │   ├── geminiService.js       # Kindwise + Gemini Vision disease diagnosis
│   │   ├── historicalMandiService.js   # Data.gov.in historical mandi fetcher
│   │   ├── mandiCatalogService.js # Hybrid catalog queries & fallback cache
│   │   ├── mandiCatalogSyncService.js  # Catalog synchronization scheduler
│   │   └── mandiService.js        # Live mandi data parsing service
│   ├── tests/                     # Jest + Supertest suites (164 passing tests)
│   │   ├── assistantLanguages.test.js
│   │   ├── auth.test.js
│   │   ├── cropOwnership.test.js
│   │   ├── health.test.js
│   │   ├── modulesValidation.test.js
│   │   ├── payment.test.js
│   │   ├── priceCatalog.test.js
│   │   └── setup.js
│   ├── utils/
│   │   ├── adminAuth.js           # Authorized Admin email allowlist & bootstrap helper
│   │   ├── catalogNormalizer.js   # State/district/market canonical normalization
│   │   ├── indianLanguages.js     # 12 Indian regional AI language directives
│   │   ├── *MandiCatalog.js       # State-level verified APMC catalogs (28 states + Delhi)
│   │   └── indiaData.js / kaggleCatalog.json / escapeRegex.js
│   ├── Dockerfile
│   ├── app.js                     # Express application factory (used by server & Jest)
│   ├── package.json
│   └── server.js                  # HTTP server entry point with graceful shutdown
│
├── frontend/
│   ├── public/                    # Static favicon and public assets
│   ├── src/
│   │   ├── components/            # Navbar, ProtectedRoute, ProfilePhotoUploader, UserAvatarBadge, AssistantLanguageSelect, RazorpayCheckout
│   │   ├── config/                # API URL configuration (api.js)
│   │   ├── dashboards/
│   │   │   ├── admin/             # Admin management, listings, audits, users, finance, disputes
│   │   │   ├── exporter/          # Exporter sourcing, RFQs, logistics, compliance, AI assistant
│   │   │   ├── farmer/            # Farmer overview, crops, diagnosis, income, prices, 162-item Buy Inputs, AI assistant
│   │   │   └── user/              # Light-theme Buyer marketplace, cart, wishlist, alerts, orders
│   │   ├── data/
│   │   │   └── farmInputsCatalog.js # 162 farm input products across 14 categories
│   │   ├── layouts/               # Responsive role-specific sidebar and mobile drawer shells
│   │   ├── pages/                 # Public & auth pages (Home, Login, AdminLogin, Register, RoleSelection, MarketTrends)
│   │   ├── styles/                # Shared design system styles (ds.js)
│   │   ├── utils/                 # Chart builders, form validation, dashboard helpers, profile utils, regional languages
│   │   ├── App.jsx                # React Router v7 routes and route protection
│   │   └── main.jsx               # React DOM bootstrap entry point
│   ├── tests/                     # Node native unit test suites (28 passing tests)
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   ├── vercel.json                # Vercel SPA rewrite rule
│   └── vite.config.js             # Vite configuration with React plugin
│
├── images/                        # Architecture diagrams & UI screenshots
│   ├── Admin dashboard.png
│   ├── Admin profile.png
│   ├── Browse the items in byuer dashbaord.png
│   ├── Buyer dashboard.png
│   ├── Buyer marketplace pipeline diagram.jpg
│   ├── Exporter dashboard.png
│   ├── Farmer dashboard.png
│   ├── FX and markets in exporter dashboard.png
│   ├── Home page.png
│   ├── Login and Register page.png
│   ├── Main Dashboards.png
│   ├── Price prediction in farmer dashboard.png
│   ├── Price prediction pipeline diagram.jpg
│   ├── Razerpay integration.png
│   └── Reports and pdfs downloads.png
│
├── ml/                            # Machine Learning Price Prediction Subsystem
│   ├── models/                    # Serialized scikit-learn models (*.joblib)
│   ├── predict_dynamic.py         # Dynamic multi-model prediction CLI script
│   ├── predict_price.py           # Standard commodity price inference script
│   ├── train_dynamic_model.py     # Script to train RandomForest on mandi data
│   ├── train_price_model.py       # Basic price model training script
│   ├── requirements.txt           # Python dependencies (scikit-learn, pandas, numpy)
│   └── README.md
│
├── docker-compose.yml             # Local full-stack container orchestration
├── .gitignore
├── LICENSE                        # MIT Open-Source License
└── README.md                      # Comprehensive Project Documentation
```

---

## 16. Visual Interface Gallery

The following real screenshots illustrate the user experience across all stakeholder dashboards:

| Section / Workflow | Screenshot Preview |
|---|---|
| **Platform Landing Page**<br>Public introduction, market highlights, features | ![AgroConnect 360 Landing Page](images/Home%20page.png) |
| **Authentication System**<br>Simple email & password sign in with show/hide toggle | ![Sign In & Registration](images/Login%20and%20Register%20page.png) |
| **Stakeholder Workspace Hub**<br>Role selection and authenticated workspace entry | ![Role Dashboards Overview](images/Main%20Dashboards.png) |
| **Farmer Operations Dashboard**<br>Crop metrics, weather, active listings, order revenue | ![Farmer Dashboard](images/Farmer%20dashboard.png) |
| **ML Commodity Price Prediction**<br>RandomForest forecasted modal rates with confidence bands | ![Price Prediction Engine](images/Price%20prediction%20in%20farmer%20dashboard.png) |
| **Buyer / Consumer Dashboard**<br>Active orders, fresh produce discovery, shopping cart | ![Buyer Dashboard](images/Buyer%20dashboard.png) |
| **Marketplace Produce Catalog**<br>Filter by commodity, harvest location, and direct farmer pricing | ![Browse Marketplace Items](images/Browse%20the%20items%20in%20byuer%20dashbaord.png) |
| **Exporter Global Trading Dashboard**<br>Bulk sourcing, RFQs, container logistics, compliance | ![Exporter Dashboard](images/Exporter%20dashboard.png) |
| **International FX & Export Markets**<br>Global commodity price intelligence & foreign exchange rates | ![Exporter Market Analytics](images/FX%20and%20markets%20in%20exporter%20dashboard.png) |
| **Administrator Operations Console**<br>Global listings moderation with sequential row numbering | ![Admin Listings Management](images/Admin%20dashboard.png) |
| **Admin System Profile & Governance**<br>Audit logging, security settings, user management | ![Admin Profile & Governance](images/Admin%20profile.png) |
| **Razorpay Payment Checkout**<br>Integrated online payment modal supporting UPI, Cards & NetBanking | ![Razorpay Online Payment Checkout](images/Razerpay%20integration.png) |
| **Price Prediction Pipeline Architecture**<br>APMC dataset normalization, dynamic training, low-to-high charting | ![Price Prediction Pipeline Architecture](images/Price%20prediction%20pipeline%20diagram.jpg) |
| **Buyer Marketplace Pipeline Architecture**<br>Direct discovery, cart, stock locking & Razorpay checkout flow | ![Buyer Marketplace Pipeline Architecture](images/Buyer%20marketplace%20pipeline%20diagram.jpg) |
| **PDF Reporting & Export Documentation**<br>Downloadable trade receipts and agronomic summaries | ![Reports & PDF Downloads](images/Reports%20and%20pdfs%20downloads.png) |

---

## 17. Testing and Verification

All core backend and frontend subsystems are covered by automated test suites, static linting, and production bundling:

### 1. Backend Jest & Supertest Suite (`cd backend && npm test`)
```text
Test Suites: 7 passed, 7 total
Tests:       164 passed, 164 total
```
Verified test suites in [backend/tests/](backend/tests/):
- `auth.test.js` — Registration, Login, `/api/auth/admin/login`, `ADMIN_EMAIL` allowlist enforcement, blocked admin/reserved-email registration, JWT verification, and RBAC (`401`/`403`)
- `modulesValidation.test.js` — Profile & `completeProfile` admin escalation block, MyFarm, Farmer dashboard stats (`listed`/`growing`/`ready`), avatar upload, crop & diagnosis inputs, Smart Farm Planner 6–8 month harvest validation, export forms, and Admin broadcast RBAC
- `priceCatalog.test.js` — State/district/market catalog deduplication and normalization across 28 Indian states + Delhi
- `assistantLanguages.test.js` — Multilingual native-script enforcement across Indian regional languages
- `payment.test.js` — Server-side Razorpay order integrity, HMAC signature checks, and webhook idempotency
- `cropOwnership.test.js` — Strict farmer ownership enforcement on crop CRUD operations
- `health.test.js` — `/api/health` liveness & `/api/ready` readiness checks

### 2. Frontend Unit Tests, Lint & Build
```bash
cd frontend
node --test tests/*.test.mjs   # 8 / 8 suites, 28 / 28 tests passed
npm run lint                    # oxlint: 0 errors across 112 files (77 warnings)
npm run build                   # vite v8.3.5: 2446 modules transformed, built in 951ms
```
Verified frontend unit suites in [frontend/tests/](frontend/tests/):
- `farmerDashboardUtils.test.mjs`, `farmAnalyticsCharts.test.mjs`, `incomeCharts.test.mjs`, `forecastChart.test.mjs`, `farmInputsCatalog.test.mjs`, `formValidation.test.mjs`, `profileUtils.test.mjs`, and `regionalLanguages.test.mjs`.

---

## 18. Current Limitations & Future Enhancements

### Current System Limitations
1. **In-Memory Cache Volatility:** Weather data and dynamic prediction refresh locks use in-memory `Map` structures. In multi-instance cluster deployments, these caches should be backed by Redis.
2. **Single-Currency Checkout:** Razorpay order payment amounts are denominated in Indian Rupees (INR). Multi-currency conversion for foreign buyers in international export transactions requires manual bank remittance outside the retail checkout.
3. **Password Self-Recovery Limitation:** Following the removal of the legacy OTP service, automated self-service password recovery via signed email reset links is slated for the next release. Currently, accounts without passwords must be assigned credentials by an administrator.
4. **Third-Party API Rate Limits:** Live mandi data synchronization depends on Data.gov.in API availability. The platform implements local MongoDB fallback caching to preserve usability during upstream outages.

### Future Development Roadmap
* [ ] **IoT Farm Telemetry:** Direct ingestion of soil moisture, NPK sensor levels, and ambient canopy humidity via ESP32 / LoRaWAN microcontrollers.
* [ ] **Satellite Multispectral Scouting:** Integration with Sentinel-2 satellite imagery for automated NDVI (Normalized Difference Vegetation Index) crop vigor mapping.
* [ ] **Vernacular Voice Interface (STT/TTS):** Adding speech-to-text and spoken audio output on top of the existing 12-language regional text AI assistants.
* [ ] **Blockchain Provenance Tracking:** Hyperledger / EVM-based smart contracts for farm-to-table batch traceability in certified organic and export-grade crops.
* [ ] **Native Mobile Application:** Cross-platform React Native / Flutter mobile application featuring offline data caching for remote farming regions with low connectivity.

---

## 19. Project Impact & Engineering Significance

### Alignment with Academic & Engineering Standards
AgroConnect 360 was engineered to fulfill the criteria for **Final-Year Computer Science & Engineering Capstone Projects** and the **Karnataka State Council for Science and Technology (KSCST) Student Project Programme (SPP)**:

1. **Societal Relevance:** Directly addresses United Nations Sustainable Development Goals (SDG 2: Zero Hunger, SDG 8: Decent Work and Economic Growth, and SDG 12: Responsible Consumption and Production).
2. **Interdisciplinary Integration:** Combines modern web development, applied machine learning (RandomForest regression), cloud computer vision (Gemini), distributed micro-services, and financial payment gateways.
3. **Economic Empowerment:** Provides smallholder farmers with transparent market intelligence to eliminate asymmetric information exploitation by intermediary cartels.
4. **Agricultural Sustainability:** Assists farmers in identifying crop diseases during early stages, reducing pesticide overuse through targeted chemical and biological treatment recommendations.

---

## 20. Contributing

Contributions to improve AgroConnect 360 are welcome. Please follow standard open-source branch workflows:

1. **Fork the Repository:**
   Click the **Fork** button on [GitHub](https://github.com/AjayKumarKR07/agroconnect-360).
2. **Create a Feature Branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit Your Modifications:**
   ```bash
   git commit -m "feat: describe the capability added or bug fixed"
   ```
4. **Push to Your Branch:**
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Open a Pull Request:**
   Submit a PR with a description of changes and verification steps.

---

## 21. License

This project is licensed under the **MIT License**.  
See the [LICENSE](LICENSE) file for complete terms and permissions.

```text
MIT License

Copyright (c) 2026 Ajay Kumar K R

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.
```

---

## 22. Author & Acknowledgments

### Project Lead & Developer
* **Ajay Kumar K R**  
  *GitHub:* [@AjayKumarKR07](https://github.com/AjayKumarKR07)  
  *Repository:* [agroconnect-360](https://github.com/AjayKumarKR07/agroconnect-360)

### Institutional & API Acknowledgments
* **Open Government Data (OGD) Platform India ([data.gov.in](https://data.gov.in))** — For public APMC mandi price and arrival datasets.
* **OpenWeatherMap** — For meteorological forecasts and weather condition feeds.
* **Google Gemini AI & Groq** — For computer vision and language model APIs supporting agricultural pathology diagnostics.
* **Razorpay Software Private Limited** — For developer payment gateway infrastructure and test mode sandbox support.

<div align="center">
  <sub>🌾 Built with dedication for Indian agriculture and sustainable digital innovation.</sub>
</div>
