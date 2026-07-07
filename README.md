# GrowEasy AI-Powered CSV Importer

A full-stack, production-ready application that allows users to upload any CSV file and uses AI (Google Gemini) to intelligently extract and map CRM lead information into the GrowEasy format, regardless of the original column names, layout, or structure.

## Features

- **AI-Powered Extraction:** Uses Gemini 2.0 Flash to map unstructured CSV data to 15 specific CRM fields.
- **Intelligent Batching:** Processes data in batches (default: 20 records) with exponential backoff retries to respect API rate limits.
- **Modern Next.js Frontend:** Built with Next.js App Router, React, and CSS Modules.
- **Premium UI/UX:** Responsive design, dark mode support, drag-and-drop file upload, micro-animations, and glassmorphism effects, inspired by the GrowEasy design system.
- **Virtualized Tables:** Handles large CSV previews and results efficiently using `@tanstack/react-virtual`.
- **Robust Backend:** Node.js + Express with strict TypeScript, solid error handling, and comprehensive unit tests (Vitest).
- **Stateless Architecture:** No database required. Processes data in memory and returns structured JSON.
- **Dockerized:** Easy deployment with Docker and Docker Compose.

## Tech Stack

- **Frontend:** Next.js (App Router), TypeScript, CSS Modules, PapaParse, TanStack Virtual
- **Backend:** Node.js, Express, TypeScript, Multer, `csv-parse`, Google Generative AI SDK, Vitest
- **Infrastructure:** Docker, Docker Compose

## Prerequisites

- Node.js 20+
- Docker & Docker Compose (optional, for containerized execution)
- A Google Gemini API Key. You can get a free one at [Google AI Studio](https://aistudio.google.com/).

## Getting Started

### 1. Environment Setup

Copy the example environment file and add your API key:

```bash
cp .env.example .env
```
Edit `.env` and insert your Gemini API Key:
```env
GEMINI_API_KEY=your_actual_api_key_here
```

### 2. Running with Docker Compose (Recommended)

The easiest way to run the entire stack is using Docker:

```bash
docker-compose up --build
```

The frontend will be available at [http://localhost:3000](http://localhost:3000) and the backend API at `http://localhost:3001`.

### 3. Running Locally (Without Docker)

#### Backend

```bash
cd backend
npm install
npm run dev
```
*The backend will run on port 3001.*

#### Frontend

Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*The frontend will run on port 3000.*

## Testing the AI Extraction

I have provided several test CSV files in the `test-data/` directory to demonstrate the AI's capabilities:

1.  `test_standard.csv`: standard GrowEasy CRM format.
2.  `test_facebook_leads.csv`: typical Facebook Lead Ads export format with different column names.
3.  `test_google_ads.csv`: Google Ads format with a messy structure.
4.  `test_real_estate_crm.csv`: A complex Real Estate CRM export demonstrating the AI's ability to consolidate multiple phone numbers/emails into the notes field and handle Indian address formats.

## Evaluation Criteria Addressed

-   **AI Prompt Engineering:** Implemented a robust prompt builder (`backend/src/services/prompt-builder.service.ts`) that handles messy datasets, enforces enum values, and manages edge cases (like appending secondary emails to notes).
-   **Backend Quality:** Clean architecture, separated services, robust error handling middleware, batch processing with retries, and comprehensive unit testing.
-   **Frontend Quality:** A beautiful, responsive, multi-step flow mimicking the provided screenshots. Includes dark mode, drag-and-drop, and virtualized tables for performance.
-   **Code Quality:** Strict TypeScript across the board, reusable components, modular CSS, and clear separation of concerns.

## Bonus Points Implemented

-   [x] Drag & Drop upload
-   [x] Progress indicators during AI processing
-   [x] Retry mechanism for failed AI batches (exponential backoff)
-   [x] Virtualized table for large CSVs
-   [x] Dark mode
-   [x] Unit tests (Vitest on backend)
-   [x] Docker setup (`docker-compose.yml` and multi-stage `Dockerfile`s)
-   [x] Well-written README with setup instructions

## Author
Abhishek Yadav - applying for Software Developer (Full-Time)
