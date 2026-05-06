"""LinkedIn scraping and persistence service layer."""

from __future__ import annotations

import os
from dataclasses import dataclass
import inspect
from typing import Any
from uuid import uuid4

from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.job import Job
from app.utils.logger import logger

# linkedin-jobs-scraper picks strategy based on LI_AT_COOKIE at import time.
# Map our project env var before importing the library.
settings = get_settings()
if settings.LINKEDIN_SESSION_COOKIE and not os.getenv("LI_AT_COOKIE"):
    os.environ["LI_AT_COOKIE"] = settings.LINKEDIN_SESSION_COOKIE

try:
    from linkedin_jobs_scraper import LinkedinScraper
    from linkedin_jobs_scraper.events import Events
    from linkedin_jobs_scraper.query import Query, QueryOptions
except ImportError:  # pragma: no cover
    LinkedinScraper = None
    Events = None
    Query = None
    QueryOptions = None


@dataclass
class ScrapeStats:
    total_collected: int = 0
    inserted: int = 0
    duplicates: int = 0


def _safe_get(value: Any, key: str, default: Any = None) -> Any:
    """Access values from either object attributes or dict keys."""
    if value is None:
        return default
    if hasattr(value, key):
        return getattr(value, key)
    if isinstance(value, dict):
        return value.get(key, default)
    return default


def _normalize_job(raw_job: Any) -> dict[str, Any]:
    """Normalize scraper event payload into DB-ready dictionary."""
    job_id = _safe_get(raw_job, "job_id") or _safe_get(raw_job, "id")
    if not job_id:
        # Fallback to apply link hash-ish ID for resiliency.
        job_id = str(_safe_get(raw_job, "link_apply", "")) or str(uuid4())

    industries = _safe_get(raw_job, "industries")
    if isinstance(industries, str):
        industries = [industries]

    return {
        "linkedin_job_id": str(job_id),
        "title": _safe_get(raw_job, "title", "") or "Unknown Title",
        "company": _safe_get(raw_job, "company", "") or "Unknown Company",
        "company_link": _safe_get(raw_job, "company_link"),
        "location": _safe_get(raw_job, "location"),
        "employment_type": _safe_get(raw_job, "employment_type"),
        "seniority_level": _safe_get(raw_job, "seniority_level"),
        "job_function": _safe_get(raw_job, "job_function"),
        "industries": industries,
        "apply_link": _safe_get(raw_job, "link_apply"),
        "company_logo": _safe_get(raw_job, "company_logo"),
        "description": _safe_get(raw_job, "description"),
        "salary": _safe_get(raw_job, "salary"),
        "posted_time": _safe_get(raw_job, "date"),
    }


def scrape_jobs(keywords: list[str], limit: int = 25, location: str | None = None) -> list[dict[str, Any]]:
    """Scrape LinkedIn jobs for provided keywords."""
    if LinkedinScraper is None:
        raise RuntimeError(
            "linkedin-jobs-scraper is not installed. Run: pip install linkedin-jobs-scraper"
        )
    if not os.getenv("LI_AT_COOKIE"):
        logger.warning(
            "LI_AT_COOKIE is missing; scraper will fall back to anonymous strategy."
        )
    else:
        logger.info("LI_AT_COOKIE detected; authenticated strategy should be used.")

    collected: list[dict[str, Any]] = []

    def on_data(event_data: Any) -> None:
        normalized = _normalize_job(event_data)
        collected.append(normalized)
        logger.info("Collected job: %s at %s", normalized["title"], normalized["company"])

    def on_error(error: Exception) -> None:
        logger.error("Scraper error: %s", error)

    scraper = LinkedinScraper(
        headless=True,
        max_workers=1,
        slow_mo=0.5,
        page_load_timeout=40,
    )

    scraper.on(Events.DATA, on_data)
    scraper.on(Events.ERROR, on_error)

    query_options_signature = inspect.signature(QueryOptions.__init__)
    supported_params = query_options_signature.parameters

    queries = []
    for keyword in keywords:
        options_kwargs: dict[str, Any] = {}
        if "locations" in supported_params and location:
            options_kwargs["locations"] = [location]
        if "limit" in supported_params:
            options_kwargs["limit"] = limit
        # Some versions expose this optimization flag while others do not.
        if "optimize" in supported_params:
            options_kwargs["optimize"] = True

        query_options = QueryOptions(**options_kwargs)
        queries.append(Query(query=keyword, options=query_options))

    logger.info("Starting scrape for keywords: %s", keywords)
    try:
        scraper.run(queries)
    except Exception as exc:
        # linkedin-jobs-scraper can throw when LinkedIn UI changes.
        # We treat it as a "best effort" scrape to keep the API stable.
        logger.exception("Scraper run failed: %s", exc)
    logger.info("Scrape finished. Collected %d jobs.", len(collected))
    return collected


def save_jobs(db: Session, jobs_data: list[dict[str, Any]]) -> ScrapeStats:
    """Persist jobs into DB while preventing duplicates."""
    stats = ScrapeStats(total_collected=len(jobs_data))

    if not jobs_data:
        return stats

    ids = [item["linkedin_job_id"] for item in jobs_data if item.get("linkedin_job_id")]
    existing_ids = {
        row[0]
        for row in db.query(Job.linkedin_job_id).filter(Job.linkedin_job_id.in_(ids)).all()
    }

    for item in jobs_data:
        job_id = item.get("linkedin_job_id")
        if not job_id or job_id in existing_ids:
            stats.duplicates += 1
            continue

        db.add(Job(**item))
        existing_ids.add(job_id)
        stats.inserted += 1

    db.commit()
    logger.info(
        "DB insert done | total=%d inserted=%d duplicates=%d",
        stats.total_collected,
        stats.inserted,
        stats.duplicates,
    )
    return stats
