"use client";

import { useMemo, useState } from "react";
import { TopNav } from "@/components/layout/top-nav";
import { StatsCards } from "@/components/dashboard/stats-cards";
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

export default function DashboardPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<SearchFiltersValue>(DEFAULT_FILTERS);
  const pageSize = 8;
  const { data, isLoading, isError, error } = useJobs({
    page,
    pageSize,
    keyword: filters.keyword,
    company: filters.company,
    location: filters.location
  });
  const scrapeMutation = useScrapeJobs();
  const { show } = useToast();

  const stats = useMemo(() => {
    const total = data?.total ?? 0;
    const companies = new Set(
      data?.data.map((job) => job.company).filter(Boolean) ?? []
    ).size;
    const latest = data?.data[0]?.scraped_at ?? null;
    const searchCount = filters.keyword ? 1 : 0;
    return { total, companies, latest, searchCount };
  }, [data, filters.keyword]);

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
        <StatsCards
          totalJobs={stats.total}
          companies={stats.companies}
          latestScrapedAt={stats.latest}
          searchCount={stats.searchCount}
        />
        <div className="mt-6">
          <SearchFilters
            value={filters}
            onChange={(value) => {
              setFilters(value);
              setPage(1);
            }}
            loading={isLoading}
          />
        </div>
        {isLoading && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-40" />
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
            No jobs found. Try adjusting your filters or trigger a new scrape.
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

