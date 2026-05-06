# LinkedIn Jobs Scraper Backend (FastAPI + MySQL)

Production-ready personal-use backend to scrape LinkedIn jobs, store them in MySQL, and expose clean REST APIs.

## Features

- Scrape jobs using `linkedin-jobs-scraper`
- Save jobs in MySQL via SQLAlchemy ORM
- Duplicate prevention using unique `linkedin_job_id`
- FastAPI REST APIs with async route handlers
- Search/filter + pagination support
- CORS enabled
- Health check endpoint
- Environment-based configuration (`.env`)
- Structured logging
- Beginner-friendly folder structure with scalable service layers

## Tech Stack

- Python 3.12+
- FastAPI
- SQLAlchemy
- MySQL + PyMySQL
- Pydantic
- linkedin-jobs-scraper
- Uvicorn
- python-dotenv

## Project Structure

```text
project/
│
├── app/
│   ├── main.py
│   ├── database.py
│   ├── models/
│   │   └── job.py
│   ├── schemas/
│   │   └── job_schema.py
│   ├── routes/
│   │   └── jobs.py
│   ├── services/
│   │   └── scraper_service.py
│   ├── utils/
│   │   └── logger.py
│   └── config.py
│
├── requirements.txt
├── .env
├── README.md
└── run.py
```

## MySQL Setup

1. Start your MySQL server.
2. Login to MySQL:
   ```bash
   mysql -u root -p
   ```
3. Create database:
   ```sql
   CREATE DATABASE job_scraper CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
4. Exit MySQL:
   ```sql
   EXIT;
   ```

Tables are created automatically on app startup using `Base.metadata.create_all()`.

## Environment Setup

Update `.env` if needed:

```env
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=password
DB_NAME=job_scraper

SCRAPER_KEYWORDS=Python Developer,MERN Stack,Node.js
SCRAPER_DEFAULT_LIMIT=25

CORS_ORIGINS=*
```

## Installation

```bash
python -m venv .venv
```

### Windows PowerShell

```powershell
.venv\Scripts\Activate.ps1
```

### macOS/Linux

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

## Run the API

### Option 1: Using run.py

```bash
python run.py
```

### Option 2: Using uvicorn directly

```bash
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Swagger docs:

- [http://localhost:8000/docs](http://localhost:8000/docs)

## API Endpoints

- `GET /health` - Health check
- `GET /jobs` - List jobs (pagination + filters)
- `GET /jobs/{id}` - Get job by DB ID
- `GET /jobs/search?keyword=python` - Search by keyword
- `POST /scrape` - Trigger scraping and save jobs

## API Examples (curl)

### 1. Health Check

```bash
curl -X GET "http://localhost:8000/health"
```

### 2. List Jobs (default pagination)

```bash
curl -X GET "http://localhost:8000/jobs?page=1&page_size=20"
```

### 3. Filter Jobs

```bash
curl -X GET "http://localhost:8000/jobs?page=1&page_size=20&keyword=python&location=india&company=google"
```

### 4. Get Single Job by ID

```bash
curl -X GET "http://localhost:8000/jobs/1"
```

### 5. Search Jobs

```bash
curl -X GET "http://localhost:8000/jobs/search?keyword=python&page=1&page_size=10"
```

### 6. Trigger Scrape

```bash
curl -X POST "http://localhost:8000/scrape" \
  -H "Content-Type: application/json" \
  -d "{\"keywords\": [\"Python Developer\", \"Node.js\"], \"limit\": 20, \"location\": \"India\"}"
```

## Request/Response Notes

- `POST /scrape` response includes:
  - `total_collected`
  - `inserted`
  - `duplicates`
- Duplicate handling is based on unique `linkedin_job_id`.
- Pagination params:
  - `page` (default `1`, min `1`)
  - `page_size` (default `20`, min `1`, max `100`)

## Development Notes

- The scraper can be slow depending on keyword count and network conditions.
- Route handlers are async; DB and scraper heavy work runs safely without blocking the main event loop.
- You can extend this with background workers (Celery/RQ) for larger scrape jobs.

## Troubleshooting

- **MySQL connection failed**: verify DB host/user/password/db in `.env`.
- **Scraper issues**: ensure Chrome/Chromium dependencies required by `linkedin-jobs-scraper` are installed.
- **No jobs returned**: try broader keywords and remove location filters.
