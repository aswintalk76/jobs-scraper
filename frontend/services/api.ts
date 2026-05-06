import axios from "axios";
import { API_BASE_URL } from "@/lib/utils";
import type { JobsListResponse, Job } from "@/types/job";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000
});

export async function fetchJobs(params: {
  page?: number;
  page_size?: number;
  keyword?: string;
  company?: string;
  location?: string;
}) {
  const res = await api.get<JobsListResponse>("/jobs", { params });
  return res.data;
}

export async function searchJobs(params: {
  keyword: string;
  page?: number;
  page_size?: number;
}) {
  const res = await api.get<JobsListResponse>("/jobs/search", { params });
  return res.data;
}

export async function fetchJob(id: string | number) {
  const res = await api.get<Job>(`/jobs/${id}`);
  return res.data;
}

export async function triggerScrape(body?: { keywords?: string[]; limit?: number; location?: string }) {
  const res = await api.post("/scrape", body ?? {});
  return res.data as {
    message: string;
    total_collected: number;
    inserted: number;
    duplicates: number;
  };
}

export { api };

