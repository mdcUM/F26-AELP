"use client";

import { useEffect, useState } from "react";

export type HybridSearchResult = {
  result_type: "article" | "company";
  record_id: number;
  title: string;
  snippet: string;
  company_id: number | null;
  score: number;
};

type SearchState = {
  query: string;
  results: HybridSearchResult[];
  loading: boolean;
  error: string | null;
};

const EMPTY_STATE: SearchState = {
  query: "",
  results: [],
  loading: false,
  error: null,
};

function isSearchResult(value: unknown): value is HybridSearchResult {
  if (typeof value !== "object" || value === null) return false;
  const result = value as Record<string, unknown>;
  return (
    (result.result_type === "article" || result.result_type === "company") &&
    typeof result.record_id === "number" &&
    typeof result.title === "string" &&
    typeof result.snippet === "string" &&
    (typeof result.company_id === "number" || result.company_id === null) &&
    typeof result.score === "number"
  );
}

async function fetchHybridSearch(
  query: string,
  signal: AbortSignal,
): Promise<HybridSearchResult[]> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    throw new Error("Supabase search is not configured.");
  }

  const response = await fetch(`${supabaseUrl}/functions/v1/search`, {
    method: "POST",
    headers: {
      apikey: publishableKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      match_count: 10,
      similarity_threshold: 0.45,
    }),
    signal,
  });

  const body: unknown = await response.json();
  if (!response.ok) {
    const message =
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
        ? body.error
        : `Search failed (${response.status}).`;
    throw new Error(message);
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("results" in body) ||
    !Array.isArray(body.results) ||
    !body.results.every(isSearchResult)
  ) {
    throw new Error("Search returned an invalid response.");
  }

  return body.results;
}

export function useHybridSearch(query: string, enabled = true) {
  const normalizedQuery = query.trim();
  const [state, setState] = useState<SearchState>(EMPTY_STATE);

  useEffect(() => {
    if (!enabled || !normalizedQuery) return;

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      setState({ query: normalizedQuery, results: [], loading: true, error: null });
      void fetchHybridSearch(normalizedQuery, controller.signal)
        .then((results) => {
          setState({ query: normalizedQuery, results, loading: false, error: null });
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setState({
            query: normalizedQuery,
            results: [],
            loading: false,
            error: error instanceof Error ? error.message : "Search failed.",
          });
        });
    }, 250);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [enabled, normalizedQuery]);

  if (!enabled || !normalizedQuery) return EMPTY_STATE;
  if (state.query !== normalizedQuery) {
    return { query: normalizedQuery, results: [], loading: true, error: null };
  }
  return state;
}
