# 🚀 Savarkar Archive MVP: Technical Strategy

This document outlines the technical strategy and implementation details for the MVP (Minimum Viable Product) of the Savarkar Digital Heritage Archive.

---

## 🎯 MVP Goals

The primary goal of the MVP is to establish a secure, scalable foundation for the digital repository and provide an end-to-end flow from PDF upload to public reading.

1. **Robust Ingestion**: Reliable text extraction from both digital and scanned PDFs.
2. **Premium Reading Experience**: High-performance, accessible reader interface.
3. **Data Integrity**: Accurate metadata and verified text content.

---

## 🛠️ Implementation Details

### 1. Ingestion Pipeline (The "Engine")

The ingestion process is handled by a dedicated service in the NestJS backend:

- **PDF Parsing**: Uses `pdf-parse` for fast extraction from text-based PDFs.
- **OCR Fallback**: If no text is found, the system triggers `Tesseract.js` for optical character recognition.
- **Queueing (Planned)**: Integration with Redis/BullMQ to handle large volumes in the background without blocking the API.

### 2. Database Schema (PostgreSQL)

- **`Work`**: Stores high-level metadata (Title, Author, Volume, Category, Status).
- **`PageContent`**: Stores individual page records with `rawText`, `editedText`, and a sequence `pageNumber`. Linked to `Work` via UUID.

### 3. Frontend Architecture (Next.js)

- **Server-Side Rendering (SSR)**: Used for work landing pages to optimize SEO.
- **Client-Side Navigation**: Used within the Reader to ensure instantaneous page transitions.
- **Modular Components**: Shared UI elements (Buttons, Insets, Modals) built with TailwindCSS.

---

## 🔮 Future Enhancements (Post-MVP)

- **AI-Powered Search**: Moving beyond keywords to "concept" search using vector embeddings (OpenAI/LangChain).
- **Interactive Timeline**: A visual journey through Savarkar's life linked to specific works.
- **Audio Integration**: TTS (Text-to-Speech) for accessible narration of manuscripts.
- **Community Sourcing**: Allowing researchers to contribute to the "Edited Text" verification process.
