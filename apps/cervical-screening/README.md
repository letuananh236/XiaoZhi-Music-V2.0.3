# Cervical Screening Triage API

This Node.js service provides a simple workflow for managing cervical screening patients, triage assessments, and colposcopy follow-up visits. It can be used as a starting point for clinical decision support tools that need to capture Pap smear and HPV testing information.

## Features
- Register patients with demographic and risk factor information.
- Record screening encounters, cytology results, HPV testing outcomes, and recommended triage pathways.
- Schedule and update colposcopy appointments, including documentation of findings and biopsies.
- Query patients, exams, and appointments using simple filters.

## Getting Started
1. Install dependencies:
   ```bash
   npm install
   ```
2. Launch the API:
   ```bash
   npm start
   ```
3. By default the server listens on port `3000`.

## API Overview
- `POST /patients` – Register a new patient.
- `GET /patients` – List patients with optional risk factor filtering.
- `POST /exams` – Record a new screening exam.
- `GET /exams` – Retrieve exam records.
- `POST /appointments` – Schedule a colposcopy visit.
- `PATCH /appointments/:id` – Update appointment outcomes.

Refer to the inline documentation in `src/app.js` for request and response schemas.
