"use client";

import { useState, useEffect } from "react";
import { Search, MapPin, Building2, Briefcase } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface SearchFiltersValue {
  keyword: string;
  location: string;
  company: string;
  employmentType: string;
}

interface SearchFiltersProps {
  value: SearchFiltersValue;
  onChange: (value: SearchFiltersValue) => void;
  loading?: boolean;
}

export function SearchFilters({ value, onChange, loading }: SearchFiltersProps) {
  const [local, setLocal] = useState(value);

  useEffect(() => {
    setLocal(value);
  }, [value]);

  useEffect(() => {
    const id = setTimeout(() => {
      onChange(local);
    }, 400);
    return () => clearTimeout(id);
  }, [local, onChange]);

  const disabled = loading;

  return (
    <div className={cn("grid gap-3 md:grid-cols-4 mb-4")}>
      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by keyword…"
          className="pl-8"
          value={local.keyword}
          onChange={(e) => setLocal((prev) => ({ ...prev, keyword: e.target.value }))}
          disabled={disabled}
        />
      </div>
      <div className="relative">
        <MapPin className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Location"
          className="pl-8"
          value={local.location}
          onChange={(e) => setLocal((prev) => ({ ...prev, location: e.target.value }))}
          disabled={disabled}
        />
      </div>
      <div className="relative">
        <Building2 className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Company"
          className="pl-8"
          value={local.company}
          onChange={(e) => setLocal((prev) => ({ ...prev, company: e.target.value }))}
          disabled={disabled}
        />
      </div>
      <div className="relative">
        <Briefcase className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Select
          value={local.employmentType}
          onChange={(e) =>
            setLocal((prev) => ({ ...prev, employmentType: e.target.value }))
          }
          disabled={disabled}
        >
          <option value="">All employment types</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contract">Contract</option>
          <option value="Internship">Internship</option>
          <option value="Temporary">Temporary</option>
        </Select>
      </div>
    </div>
  );
}

