"use client";

import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, MapPin, Building2, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { TopNav } from "@/components/layout/top-nav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchJob } from "@/services/api";
import { useScrapeJobs } from "@/hooks/useScrapeJobs";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

export default function JobDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isLoading, isError } = useQuery({
    queryKey: ["job", params.id],
    queryFn: () => fetchJob(params.id)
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
      <section className="flex-1 px-4 py-4 space-y-4 max-w-4xl">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/jobs")}
          className="mb-2"
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          Back to jobs
        </Button>
        {isLoading && (
          <Card>
            <CardHeader>
              <Skeleton className="h-5 w-40 mb-2" />
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-3/4" />
            </CardContent>
          </Card>
        )}
        {isError && (
          <div className="text-sm text-destructive">
            Failed to load job details.
          </div>
        )}
        {!isLoading && data && (
          <Card>
            <CardHeader>
              <CardTitle>{data.title}</CardTitle>
              <CardDescription className="flex flex-wrap items-center gap-3 mt-2">
                <span className="inline-flex items-center gap-1 text-sm">
                  <Building2 className="h-4 w-4" />
                  {data.company}
                </span>
                {data.location && (
                  <span className="inline-flex items-center gap-1 text-sm">
                    <MapPin className="h-4 w-4" />
                    {data.location}
                  </span>
                )}
                {data.posted_time && (
                  <span className="inline-flex items-center gap-1 text-sm">
                    <Clock className="h-4 w-4" />
                    {formatDate(data.posted_time)}
                  </span>
                )}
                {data.employment_type && (
                  <Badge variant="outline">{data.employment_type}</Badge>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {data.industries && data.industries.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {data.industries.map((i) => (
                    <Badge key={String(i)} variant="outline">
                      {String(i)}
                    </Badge>
                  ))}
                </div>
              )}
              <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                {data.description || "No description available."}
              </div>
              <div className="flex gap-2 pt-2 border-t border-border/60">
                {data.apply_link && (
                  <Button asChild>
                    <a href={data.apply_link} target="_blank" rel="noreferrer">
                      Apply on LinkedIn
                      <ExternalLink className="h-4 w-4 ml-1" />
                    </a>
                  </Button>
                )}
                {data.company_link && (
                  <Button asChild variant="outline">
                    <a href={data.company_link} target="_blank" rel="noreferrer">
                      Company site
                      <ExternalLink className="h-4 w-4 ml-1" />
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </section>
    </>
  );
}

