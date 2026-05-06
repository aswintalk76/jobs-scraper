import { useMutation, useQueryClient } from "@tanstack/react-query";
import { triggerScrape } from "@/services/api";

export function useScrapeJobs() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: triggerScrape,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["jobs"] });
    }
  });
}

