export interface Job {
  id: number;
  linkedin_job_id: string;
  title: string;
  company: string;
  company_link?: string | null;
  location?: string | null;
  employment_type?: string | null;
  seniority_level?: string | null;
  job_function?: string | null;
  industries?: unknown[] | null;
  apply_link?: string | null;
  company_logo?: string | null;
  description?: string | null;
  salary?: string | null;
  posted_time?: string | null;
  scraped_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface JobsListResponse {
  total: number;
  page: number;
  page_size: number;
  data: Job[];
}

