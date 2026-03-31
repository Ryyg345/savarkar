# 🏛️ Savarkar Digital Heritage Archive

A premium, immersive digital repository dedicated to the preservation, digitization, and study of Vinayak Damodar Savarkar's life and literary legacy. This platform aims to provide a world-class reading experience for students, researchers, and history enthusiasts.

---

## ✨ Features

- **📖 Smart Reader**: A custom-built, immersive reading interface for seamless access to digitized works.
- **🔍 Advanced Search**: Search across volumes and categories with keyword and planned semantic search.
- **🛠️ Admin Ingestion Pipeline**: Automated PDF processing system with text extraction and OCR.
- **✍️ OCR Verification Studio**: A dedicated admin interface for reviewing and refining extracted text.
- **📱 Responsive Design**: Fully optimized for desktop, tablet, and mobile devices.

## 🚀 Tech Stack

### Frontend

- **Framework**: [Next.js 16 (App Router)](https://nextjs.org/)
- **Styling**: [TailwindCSS 4](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **State Management**: React Context & Hooks

### Backend

- **Framework**: [NestJS](https://nestjs.com/)
- **ORM**: [TypeORM](https://typeorm.io/)
- **Database**: [PostgreSQL](https://www.postgresql.org/)
- **OCR/Ingestion**: [PDF-Parse](https://www.npmjs.com/package/pdf-parse) & [Tesseract.js](https://tesseract.projectnaptha.com/)

---

## 📂 Project Structure

```bash
├── backend/            # NestJS API & Data Ingestion
│   ├── src/
│   │   ├── admin/      # Ingestion & OCR services
│   │   ├── works/      # Digital library & Reader API
│   │   └── main.ts     # API Entry point
├── frontend/           # Next.js Web Application
│   ├── app/            # App Router pages
│   ├── components/     # UI Design System
│   └── public/         # Static assets
└── docs/               # Technical & Product Documentation
```

---

## 🛠️ Setup & Local Development

### Prerequisites

- [Node.js 20+](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/)

### 1. Database Setup

Create a PostgreSQL database named `hindutva_archive`.

### 2. Backend Configuration

```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory:

```env
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=hindutva_archive
```

Run the development server:

```bash
npm run start:dev
```

### 3. Database Seeding (Optional)

To prepopulate the archive with historical works, you can run the seeding script from the root directory:

```bash
# Using ts-node (recommended)
npx ts-node seed_library.ts

# Or using plain node (if you've run the JS version)
node seed.js
```

### 4. Frontend Configuration

```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:3000`.

---

## 📖 Admin Ingestion Flow

1. **Upload**: Navigate to `/admin` and upload an archive PDF.
2. **Processing**: The system automatically extracts text (or runs OCR if needed).
3. **Review**: Access the **Verification Studio** at `/admin/works/[id]/pages` to refine the output.
4. **Publish**: Verified content becomes instantly available in the public library.

---

## 📄 Documentation

Detailed technical documentation can be found in the `/docs` directory:

- [API Reference](docs/API_Reference.md)
- [Architecture](docs/Architecture.md)
- [System Design](docs/System_Design.md)
- [PRD](docs/PRD.md)
- [Product Strategy](docs/MVP_Tech_Doc.md)
