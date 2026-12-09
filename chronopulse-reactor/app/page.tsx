"use client";

import { useEffect, useState, type FormEvent } from "react";

type AnomalyKey = "zero-inbox" | "infinite-espresso" | "silent-standup";

type PingItem = {
  id: string;
  codename: string;
  anomaly: AnomalyKey;
  note: string;
  createdAt: string;
};

type ApiData = {
  counts: Record<AnomalyKey, number>;
  pings: PingItem[];
};

const anomalies: { key: AnomalyKey; label: string }[] = [
  { key: "zero-inbox", label: "Zero inbox" },
  { key: "infinite-espresso", label: "Infinite espresso" },
  { key: "silent-standup", label: "Silent standup" },
];

export default function Home() {
  const [data, setData] = useState<ApiData | null>(null);
  const [anomaly, setAnomaly] = useState<AnomalyKey>("zero-inbox");
  const [codename, setCodename] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadPings() {
      try {
        const response = await fetch("/api/hello");
        if (!response.ok) throw new Error("Could not load reports.");

        const result: ApiData = await response.json();
        if (!cancelled) setData(result);
      } catch {
        if (!cancelled) setError("Could not load reports. Try refreshing.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadPings();
    return () => {
      cancelled = true;
    };
  }, []);

  async function submitPing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/hello", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ anomaly, codename, note }),
      });
      const result = (await response.json()) as ApiData & { error?: string };

      if (!response.ok) {
        throw new Error(result.error || "Could not submit report.");
      }

      setData(result);
      setNote("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Could not submit report.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-6 py-12">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-blue-700 dark:text-blue-300">
          Chronopulse Reactor
        </p>
        <h1 className="text-3xl font-bold tracking-tight">
          Timeline anomaly reports
        </h1>
        <p className="text-zinc-600 dark:text-zinc-300">
          Log a strange event and see the latest reports from the team.
        </p>
      </header>

      <form
        onSubmit={submitPing}
        className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 text-zinc-950 shadow-sm"
      >
        <label className="block space-y-1">
          <span className="font-medium">Anomaly</span>
          <select
            className="block w-full rounded-md border border-zinc-300 bg-white p-2 text-zinc-950"
            value={anomaly}
            onChange={(event) => setAnomaly(event.target.value as AnomalyKey)}
          >
            {anomalies.map((item) => (
              <option key={item.key} value={item.key}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="font-medium">Codename</span>
          <input
            className="block w-full rounded-md border border-zinc-300 bg-white p-2 text-zinc-950 placeholder:text-zinc-500"
            maxLength={32}
            value={codename}
            onChange={(event) => setCodename(event.target.value)}
            placeholder="Anonymous Operative"
          />
        </label>

        <label className="block space-y-1">
          <span className="font-medium">What happened?</span>
          <textarea
            className="block w-full rounded-md border border-zinc-300 bg-white p-2 text-zinc-950 placeholder:text-zinc-500"
            maxLength={120}
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Add a short report"
          />
        </label>

        <button
          className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Submitting..." : "Report anomaly"}
        </button>

        {error && (
          <p className="text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
      </form>

      <section aria-labelledby="reports-heading" className="space-y-5">
        <h2 className="text-xl font-semibold" id="reports-heading">
          Recent reports
        </h2>

        {isLoading ? (
          <p className="text-zinc-600 dark:text-zinc-300">Loading reports...</p>
        ) : data ? (
          <>
            <ul className="grid gap-3 sm:grid-cols-3">
              {anomalies.map((item) => (
                <li
                  className="rounded-xl border border-zinc-200 bg-white p-4 text-zinc-950"
                  key={item.key}
                >
                  <p className="text-sm text-zinc-600">{item.label}</p>
                  <p className="text-2xl font-semibold">
                    {data.counts[item.key]}
                  </p>
                </li>
              ))}
            </ul>

            {data.pings.length === 0 ? (
              <p className="text-zinc-600 dark:text-zinc-300">No reports yet.</p>
            ) : (
              <ul className="space-y-3">
                {data.pings.map((ping) => (
                  <li
                    className="rounded-xl border border-zinc-200 bg-white p-4 text-zinc-950"
                    key={ping.id}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-semibold">{ping.codename}</h3>
                      <time
                        className="text-sm text-zinc-500"
                        dateTime={ping.createdAt}
                      >
                        {new Date(ping.createdAt).toLocaleString()}
                      </time>
                    </div>
                    <p className="text-sm text-blue-800">{ping.anomaly}</p>
                    <p className="mt-2 text-zinc-700">{ping.note}</p>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className="text-zinc-600 dark:text-zinc-300">Reports are unavailable.</p>
        )}
      </section>
    </main>
  );
}
