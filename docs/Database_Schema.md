# Database Schema Reference

The Savarkar Digital Archive uses a relational database (PostgreSQL) managed by TypeORM. The minimal, robust design centers around the digitization and preservation of large documents via granular page-level tracking.

## Entity Relationship Model

```mermaid
erDiagram
    Work ||--o{ PageContent : "has many pages"
    
    Work {
        uuid id PK
        varchar title "Volume or Book name"
        varchar pdfUrl "Path to original PDF source"
        varchar status "e.g., pending, processing, completed"
        timestamp createdAt
        timestamp updatedAt
    }

    PageContent {
        uuid id PK
        uuid workId FK "References Work.id"
        integer pageNumber "Ordered index of the page"
        text rawText "Raw OCR extraction output"
        text editedText "Human-verified or edited text"
        varchar chapterTitle "Optional heading for the page/section segment"
        varchar status "e.g., pending, reviewed"
        timestamp createdAt
        timestamp updatedAt
    }
```

## Schema Details

### 1. `Work` Table

Represents a physical or logical volume (like a book or large manuscript).

* **`id`** (`uuid`): Primary key.
* **`title`** (`varchar`): The readable name of the volume. Editable by administrators.
* **`pdfUrl`** (`varchar`, *nullable*): Reference URL / file path pointing to the source PDF document.
* **`status`** (`varchar`): Current processing state of the entire volume (e.g., `completed`, `processing`).
* **`createdAt`**, **`updatedAt`**: standard TypeORM timestamps.

### 2. `PageContent` Table

Represents an individual extracted page (segment) of a `Work`.

* **`id`** (`uuid`): Primary key.
* **`work`** (`ManyToOne -> Work`): The parent volume this page belongs to.
* **`pageNumber`** (`integer`): Indicates the visual ordering of the page. Crucial for navigation and reading sequence. Constrained to be unique per volume (`@Index(['work', 'pageNumber'], { unique: true })`).
* **`rawText`** (`text`, *nullable*): The original string extracted by the background OCR pipeline. Kept for historical reference/comparison.
* **`editedText`** (`text`, *nullable*): The final verified text, manually corrected by administrators. Used primarily for the reading view.
* **`chapterTitle`** (`varchar`, *nullable*): A human-added title if this specific page denotes the beginning of a fresh chapter or segment.
* **`status`** (`varchar`): Page-level verification state (`pending` or `reviewed`).
* **`createdAt`**, **`updatedAt`**: standard TypeORM timestamps.

## Additional Constraints

* **Unique Page Numbers**: A composite unique index exists on `(workId, pageNumber)` to ensure sequence integrity within a specific volume. Operations like splitting or deleting pages systematically perform re-numbering to prevent violations of this constraint.
