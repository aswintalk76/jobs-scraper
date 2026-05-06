"use client";

import { useState } from "react";
import { TopNav } from "@/components/layout/top-nav";
import { JobCard } from "@/components/jobs/job-card";
import { Pagination } from "@/components/shared/pagination";
import { SearchFilters, SearchFiltersValue } from "@/components/shared/search-filters";
import { useJobs } from "@/hooks/useJobs";
import { useScrapeJobs } from "@/hooks/useScrapeJobs";
import { useToast } from "@/components/ui/toast";
import { Skeleton } from "@/components/ui/skeleton";

const DEFAULT_FILTERS: SearchFiltersValue = {
  keyword: "",
  company: "",
  location: "",
  employmentType: ""
};

export default function JobsPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<SearchFiltersValue>(DEFAULT_FILTERS);
  const pageSize = 12;
  const { data, isLoading, isError, error } = useJobs({
    page,
    pageSize,
    keyword: filters.keyword,
    company: filters.company,
    location: filters.location
  });
  const scrapeMutation = useScrapeJobs();
  const { show } = useToast();

  const handleScrape = async () => {
    try {
      await scrapeMutation.mutateAsync();
      show({
        title: "Scrape triggered",
        description: "New jobs are being scraped from LinkedIn."
      });
    } catch (e: any) {
      show({
        title: "Scrape failed",
        description: e?.message ?? "Please check backend API.",
        variant: "destructive"
      });
    }
  };

  return (
    <>
      <TopNav
        onTriggerScrape={handleScrape}
        scraping={scrapeMutation.isPending}
      />
      <section className="flex-1 px-4 py-4 space-y-4">
        <SearchFilters
          value={filters}
          onChange={(value) => {
            setFilters(value);
            setPage(1);
          }}
          loading={isLoading}
        />
        {isLoading && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 9 }).map((_, i) => (
              <Skeleton key={i} className="h-44" />
            ))}
          </div>
        )}
        {isError && (
          <div className="text-sm text-destructive">
            Failed to load jobs. {(error as any)?.message}
          </div>
        )}
        {!isLoading && data && data.data.length === 0 && (
          <div className="border border-dashed border-border/60 rounded-lg p-8 text-center text-sm text-muted-foreground">
            No jobs found. Try different filters or trigger a new scrape.
          </div>
        )}
        {!isLoading && data && data.data.length > 0 && (
          <>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {data.data.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
            <Pagination
              page={page}
              pageSize={pageSize}
              total={data.total}
              onPageChange={setPage}
            />
          </>
        )}
      </section>
    </>
  );
}

