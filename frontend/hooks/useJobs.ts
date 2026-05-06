import { useQuery } from "@tanstack/react-query";
import { fetchJobs, searchJobs } from "@/services/api";

interface UseJobsParams {
  page: number;
  pageSize: number;
  keyword?: string;
  company?: string;
  location?: string;
}

export function useJobs(params: UseJobsParams) {
  const { page, pageSize, keyword, company, location } = params;
  const isSearch = Boolean(keyword && keyword.trim().length > 0);

  return useQuery({
    queryKey: ["jobs", { page, pageSize, keyword, company, location }],
    queryFn: () =>
      isSearch
        ? searchJobs({ keyword: keyword!, page, page_size: pageSize })
        : fetchJobs({ page, page_size: pageSize, keyword, company, location })
  });
}

