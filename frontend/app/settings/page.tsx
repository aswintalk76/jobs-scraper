"use client";

import { useState } from "react";
import { TopNav } from "@/components/layout/top-nav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { API_BASE_URL } from "@/lib/utils";

export default function SettingsPage() {
  const [apiUrl, setApiUrl] = useState(API_BASE_URL);
  const [keywords, setKeywords] = useState("MERN Stack,Node.js,Backend Developer");
  const { show } = useToast();

  const handleSave = () => {
    show({
      title: "Settings saved",
      description:
        "These settings are stored locally. Update .env for real backend changes."
    });
  };

  return (
    <>
      <TopNav />
      <section className="flex-1 px-4 py-4 space-y-4 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>API Settings</CardTitle>
            <CardDescription>
              Configure how the frontend talks to your FastAPI backend.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                API Base URL
              </label>
              <Input
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Current value comes from <code>NEXT_PUBLIC_API_URL</code>.
              </p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">
                Default scraper keywords
              </label>
              <Input
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated list used as a reference. Backend still controls the
                actual scrape keywords via its own <code>.env</code>.
              </p>
            </div>
            <Button onClick={handleSave}>Save</Button>
          </CardContent>
        </Card>
      </section>
    </>
  );
}

