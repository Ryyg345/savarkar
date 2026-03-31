# 🛡️ Savarkar Archive System Design

This document describes the high-level system design and architectural components of the Savarkar Digital Heritage Archive.

---

## 🏛️ System Overview

The system is designed as a distributed application with a Next.js frontend and a NestJS backend, backed by PostgreSQL and external services for processing and search.

---

## 🏗️ Core Components

### 1. API Architecture (NestJS)

The API is built using a controller-service-repository pattern, providing a clean separation of concerns.

- **`WorksController`**: Exposes public endpoints for retrieving archive metadata and content.
- **`AdminController`**: Securely handles the ingestion of new works and the manual review process.
- **`OCR Service`**: Orchestrates external libraries (`Tesseract.js` and `pdf-parse`) for text extraction.

### 2. Storage & Persistence

- **PostgreSQL**: Used for all structured data, including work metadata, extracted page text, and user annotations.
- **JSONB Implementation**: The `metadata` field in the `Work` table uses JSONB to allow for flexible, extensible metadata without requiring schema changes.
- **File Storage**: In the future, a CDN or AWS S3 will be used for storing original high-resolution PDF and image files.

### 3. Application Frontend (Next.js)

- **Smart Reader**: A high-performance component utilizing React Hooks for virtualized scrolling and smooth navigation within long documents.
- **Public Website**: Optimized for SEO and social sharing using Next.js Metadata and Server-Side Rendering.

---

## 🚀 Scaling & Optimization

- **Database Indexing**: Critical tables like `PageContent` are indexed by `workId` and `pageNumber` to ensure sub-millisecond retrieval times.
- **Caching Strategy**: API responses for static works are planned to be cached using Redis or an edge CDN (Vercel Edge Network).
- **Processing Offloading**: The OCR and PDF processing, currently handled within the API lifecycle, will be offloaded to a background worker process in Phase 2.
