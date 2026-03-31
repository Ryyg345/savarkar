# 🏗️ Savarkar Archive Architecture

The Savarkar Digital Heritage Archive is built on a modern, decoupled architecture to ensure scalability, performance, and a premium user experience.

---

## 💻 Frontend

Built with **Next.js 16**, the frontend focuses on delivering an immersive, high-performance reading experience.

- **Framework**: Next.js (App Router) for SSR and static site generation.
- **Styling**: TailwindCSS 4 for a custom, modular design system.
- **Interactions**: Framer Motion for smooth transitions and interactive elements.
- **Reader Engine**: A custom-designed component optimized for long-form readability.

## ⚙️ Backend

A robust **NestJS** API provides secure access to the digital works and manages the complex data ingestion pipeline.

- **Framework**: NestJS (TypeScript) for a modular and maintainable API structure.
- **Database Logic**: TypeORM for managing PostgreSQL entities.
- **Service Modules**:
  - `WorksModule`: Handles public requests for works and page content.
  - `AdminModule`: Manages PDF processing, OCR coordination, and manual verification logic.

## 🔧 Internal Services

1. **Ingestion Service**: Orchestrates the conversion of analog PDFs into searchable digital records.
2. **OCR Engine**: Utilizes `pdf-parse` for digital text extraction and `Tesseract.js` for scanned manuscript processing.
3. **Search Service**: An efficient keyword-based search (planned upgrade to Semantic Vector Search).

---

## 🔄 Data Flow

1. **Ingestion**: `Admin PDF Upload → PDF Parse / OCR → PostgreSQL`.
2. **Consumption**: `Frontend Request → NestJS Controller → PostgreSQL → Next.js SSR → Browser`.
3. **Verification**: `Admin Review → NestJS Update → Updated PageContent`.
