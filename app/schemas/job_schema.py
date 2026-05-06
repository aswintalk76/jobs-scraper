"""Pydantic schemas for Job APIs."""

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class JobBase(BaseModel):
    """Base fields shared by response schemas."""

    linkedin_job_id: str
    title: str
    company: str
    company_link: str | None = None
    location: str | None = None
    employment_type: str | None = None
    seniority_level: str | None = None
    job_function: str | None = None
    industries: list[Any] | None = None
    apply_link: str | None = None
    company_logo: str | None = None
    description: str | None = None
    salary: str | None = None
    posted_time: str | None = None
    scraped_at: datetime | None = None


class JobResponse(JobBase):
    """Serialized job response returned to clients."""

    id: int
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class JobListResponse(BaseModel):
    """Paginated response for jobs list endpoints."""

    total: int
    page: int
    page_size: int
    data: list[JobResponse]


class ScrapeRequest(BaseModel):
    """Input payload for triggering scraping."""

    keywords: list[str] | None = Field(default=None, description="Keywords to scrape")
    limit: int = Field(default=25, ge=1, le=100, description="Jobs per keyword")
    location: str | None = Field(default=None, description="Optional location filter")


class ScrapeResponse(BaseModel):
    """Result summary for scraping execution."""

    message: str
    keywords: list[str]
    total_collected: int
    inserted: int
    duplicates: int
