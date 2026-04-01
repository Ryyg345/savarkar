# 📚 Savarkar Archive API Reference

The Savarkar Archive API is a RESTful service built with [NestJS](https://nestjs.com/), providing access to the digital library and admin ingestion tools. By default, the development server runs on Port **3002**.

---

## 🏛️ Public Works API

These endpoints are used by the frontend to display works and page content in the reader.

### `GET /works`

Returns a list of all digitized works in the archive.

- **Query Parameters**:
  - `q` (string, optional): Search query to filter works by title (Planned).
- **Response**: `Array<Work>`

### `GET /works/:id`

Returns detailed metadata for a specific work.

- **Parameters**:
  - `id` (UUID): The unique ID of the work.
- **Response**: `Work`

### `GET /works/:id/pages`

Returns all pages associated with a specific work, ordered by page number.

- **Parameters**:
  - `id` (UUID): The unique ID of the work.
- **Response**: `Array<PageContent>`

---

## 🛠️ Admin Ingestion API

These endpoints are used for administrative tasks like uploading and verifying content.

### `GET /admin/works`

Returns all works with additional ingestion metadata (e.g., page count, verification status).

- **Response**: `Array<AdminWork>`

### `POST /admin/upload`

Uploads a PDF, creates a Work entry, and triggers OCR extraction.

- **Request Body**: `multipart/form-data`
  - `file`: The PDF file to be ingested.
- **Response**: `Work` (with status `processing`)

### `GET /admin/works/:id/pages`

Returns all pages for a work, including `rawText` and `editedText` for verification.

- **Parameters**:
  - `id` (UUID): The unique ID of the work.
- **Response**: `Array<PageContent>`

### `POST /admin/pages/:id`

Saves manual corrections for a specific page and marks it as `reviewed`.

- **Parameters**:
  - `id` (UUID): The unique ID of the page.
- **Request Body**:

  ```json
  {
    "editedText": "The corrected text for the page..."
  }
  ```

- **Response**: `PageContent`

---

## 🏗️ Data Models

### `Work`

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Unique identifier |
| `title` | string | Title of the work |
| `author` | string | Author name (optional) |
| `status` | string | Ingestion status (`pending`, `processing`, `completed`) |
| `createdAt` | Date | Timestamp of creation |

### `PageContent`

| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID | Unique identifier |
| `pageNumber` | number | Sequence number of the page |
| `rawText` | text | Original extracted text |
| `editedText` | text | Manually verified text |
| `status` | string | Verification status (`pending`, `reviewed`) |
