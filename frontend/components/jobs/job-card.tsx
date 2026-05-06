import Link from "next/link";
import { ExternalLink, MapPin, Clock, Building2, BookmarkPlus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, truncate } from "@/lib/utils";
import type { Job } from "@/types/job";

interface JobCardProps {
  job: Job;
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Card className="hover:shadow-md transition-shadow h-full flex flex-col">
      <CardHeader className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-base line-clamp-2">{job.title}</CardTitle>
            <CardDescription className="flex items-center gap-1 mt-1">
              <Building2 className="h-3 w-3" />
              <span className="truncate">{job.company}</span>
            </CardDescription>
          </div>
          <Badge variant="outline" className="shrink-0">
            {job.employment_type ?? "N/A"}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {job.location && (
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              {job.location}
            </span>
          )}
          {job.posted_time && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDate(job.posted_time)}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-3">
        <p className="text-xs text-muted-foreground line-clamp-3">
          {truncate(job.description, 220)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-border/60">
          <div className="flex gap-1">
            {job.industries?.slice(0, 2).map((i) => (
              <Badge key={String(i)} variant="outline">
                {String(i)}
              </Badge>
            ))}
          </div>
          <div className="flex gap-2">
            {job.apply_link && (
              <Button asChild size="sm" variant="outline">
                <a href={job.apply_link} target="_blank" rel="noreferrer">
                  Apply
                  <ExternalLink className="h-3 w-3 ml-1" />
                </a>
              </Button>
            )}
            <Button size="icon" variant="ghost" aria-label="Save job">
              <BookmarkPlus className="h-4 w-4" />
            </Button>
            <Button asChild size="sm" variant="ghost">
              <Link href={`/jobs/${job.id}`}>Details</Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

