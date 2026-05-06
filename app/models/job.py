"""SQLAlchemy model for scraped LinkedIn jobs."""

from sqlalchemy import JSON, Column, DateTime, Integer, String, Text, func

from app.database import Base


class Job(Base):
    """Represents a single LinkedIn job posting."""

    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    linkedin_job_id = Column(String(255), unique=True, index=True, nullable=False)
    title = Column(String(500), nullable=False, index=True)
    company = Column(String(500), nullable=False, index=True)
    company_link = Column(Text, nullable=True)
    location = Column(String(500), nullable=True, index=True)
    employment_type = Column(String(255), nullable=True)
    seniority_level = Column(String(255), nullable=True)
    job_function = Column(String(500), nullable=True)
    industries = Column(JSON, nullable=True)
    apply_link = Column(Text, nullable=True)
    company_logo = Column(Text, nullable=True)
    description = Column(Text, nullable=True)
    salary = Column(String(255), nullable=True)
    posted_time = Column(String(255), nullable=True)
    scraped_at = Column(DateTime(timezone=True), server_default=func.now())
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
