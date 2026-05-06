"""API routes for jobs and scraping operations."""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database import get_db
from app.models.job import Job
from app.schemas.job_schema import (
    JobListResponse,
    JobResponse,
    ScrapeRequest,
    ScrapeResponse,
)
from app.services.scraper_service import save_jobs, scrape_jobs
from app.utils.logger import logger

router = APIRouter(tags=["Jobs"])
settings = get_settings()


def _build_jobs_query(db: Session, keyword: str | None, company: str | None, location: str | None):
    query = db.query(Job)
    if keyword:
        pattern = f"%{keyword}%"
        query = query.filter(or_(Job.title.ilike(pattern), Job.description.ilike(pattern)))
    if company:
        query = query.filter(Job.company.ilike(f"%{company}%"))
    if location:
        query = query.filter(Job.location.ilike(f"%{location}%"))
    return query


@router.get("/jobs", response_model=JobListResponse)
async def list_jobs(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    keyword: str | None = Query(default=None),
    company: str | None = Query(default=None),
    location: str | None = Query(default=None),
    db: Session = Depends(get_db),
):
    """List jobs with pagination and optional filters."""

    def _fetch():
        query = _build_jobs_query(db, keyword, company, location)
        total = query.count()
        records = (
            query.order_by(Job.scraped_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )
        return total, records

    total, records = await run_in_threadpool(_fetch)
    return JobListResponse(total=total, page=page, page_size=page_size, data=records)


@router.get("/jobs/search", response_model=JobListResponse)
async def search_jobs(
    keyword: str = Query(..., min_length=1),
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    """Search jobs by keyword against title and description."""
    return await list_jobs(page=page, page_size=page_size, keyword=keyword, db=db)


@router.get("/jobs/{job_id}", response_model=JobResponse)
async def get_job(job_id: int, db: Session = Depends(get_db)):
    """Get one job by database ID."""

    def _fetch():
        return db.query(Job).filter(Job.id == job_id).first()

    job = await run_in_threadpool(_fetch)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    return job


@router.post("/scrape", response_model=ScrapeResponse, status_code=status.HTTP_201_CREATED)
async def scrape_and_store(payload: ScrapeRequest, db: Session = Depends(get_db)):
    """Trigger scrape and persist jobs."""
    keywords = payload.keywords or settings.default_keywords
    keywords = [k.strip() for k in keywords if k.strip()]

    if not keywords:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one keyword is required.",
        )

    try:
        scraped_data = await run_in_threadpool(scrape_jobs, keywords, payload.limit, payload.location)
        stats = await run_in_threadpool(save_jobs, db, scraped_data)
    except RuntimeError as exc:
        logger.exception("Scraper runtime failure.")
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover
        # Keep /scrape stable even if scraper internals throw.
        logger.exception("Unexpected scrape failure.")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Something went wrong while scraping jobs: {exc}",
        ) from exc

    return ScrapeResponse(
        message="Scraping completed successfully.",
        keywords=keywords,
        total_collected=stats.total_collected,
        inserted=stats.inserted,
        duplicates=stats.duplicates,
    )
