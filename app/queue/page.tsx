"use client";

import { useEffect, useState } from "react";
import { LEVEL_LABELS, LEVEL_TARGETS, Level, Patient } from "@/lib/types";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { WaitTimer } from "@/components/ui/WaitTimer";
import { Card } from "@/components/ui/Card";

// Toggle between local mock data (true) and the live GET /api/queue endpoint (false).
const USE_MOCK = true;

// Poll the queue API every 5 seconds.
const POLL_INTERVAL_MS = 5000;

// Shape returned by GET /api/queue for each waiting patient.
interface QueuePatient extends Patient {
  waitMinutes: number;
  ratio: number;
  overdue: boolean;
  isNext: boolean;
}

// Helper to build a Unix timestamp (ms) for N minutes ago so WaitTimer shows realistic live times.
function minutesAgo(minutes: number): number {
  return Date.now() - minutes * 60_000;
}

// 10 fake patients with mixed levels, arrival times, some overdue, one L1, and one isNext.
const MOCK_PATIENTS: QueuePatient[] = [
  {
    id: "p-101",
    name: "Aarav Mehta",
    level: 1,
    status: "waiting",
    arrivedAt: minutesAgo(2),
    waitMinutes: 2,
    ratio: 2.0,
    overdue: true,
    isNext: true,
  },
  {
    id: "p-102",
    name: "Priya Nair",
    level: 2,
    status: "waiting",
    arrivedAt: minutesAgo(16),
    waitMinutes: 16,
    ratio: 1.6,
    overdue: true,
    isNext: false,
  },
  {
    id: "p-103",
    name: "Rohan Sharma",
    level: 3,
    status: "waiting",
    arrivedAt: minutesAgo(42),
    waitMinutes: 42,
    ratio: 1.4,
    overdue: true,
    isNext: false,
  },
  {
    id: "p-104",
    name: "Ananya Iyer",
    level: 2,
    status: "waiting",
    arrivedAt: minutesAgo(11),
    waitMinutes: 11,
    ratio: 1.1,
    overdue: true,
    isNext: false,
  },
  {
    id: "p-105",
    name: "Kabir Verma",
    level: 4,
    status: "waiting",
    arrivedAt: minutesAgo(66),
    waitMinutes: 66,
    ratio: 1.1,
    overdue: true,
    isNext: false,
  },
  {
    id: "p-106",
    name: "Sneha Kulkarni",
    level: 2,
    status: "waiting",
    arrivedAt: minutesAgo(7),
    waitMinutes: 7,
    ratio: 0.7,
    overdue: false,
    isNext: false,
  },
  {
    id: "p-107",
    name: "Vikram Patel",
    level: 3,
    status: "waiting",
    arrivedAt: minutesAgo(21),
    waitMinutes: 21,
    ratio: 0.7,
    overdue: false,
    isNext: false,
  },
  {
    id: "p-108",
    name: "Meera Joshi",
    level: 4,
    status: "waiting",
    arrivedAt: minutesAgo(30),
    waitMinutes: 30,
    ratio: 0.5,
    overdue: false,
    isNext: false,
  },
  {
    id: "p-109",
    name: "Devansh Rao",
    level: 3,
    status: "waiting",
    arrivedAt: minutesAgo(9),
    waitMinutes: 9,
    ratio: 0.3,
    overdue: false,
    isNext: false,
  },
  {
    id: "p-110",
    name: "Tara Singh",
    level: 4,
    status: "waiting",
    arrivedAt: minutesAgo(12),
    waitMinutes: 12,
    ratio: 0.2,
    overdue: false,
    isNext: false,
  },
];

export default function QueuePage() {
  const [patients, setPatients] = useState<QueuePatient[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // When using mock data, skip network polling and load the fake queue immediately.
    if (USE_MOCK) {
      setPatients(MOCK_PATIENTS);
      setError(null);
      setLoading(false);
      return;
    }

    let isMounted = true;

    async function fetchQueue() {
      try {
        const response = await fetch("/api/queue", { cache: "no-store" });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const data: QueuePatient[] = await response.json();

        if (isMounted) {
          setPatients(data);
          setError(null);
        }
      } catch {
        if (isMounted) {
          setError("Could not load queue");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    // Fetch once immediately on mount, then poll every 5 seconds.
    fetchQueue();
    const intervalId = setInterval(fetchQueue, POLL_INTERVAL_MS);

    // Clear the interval and ignore in-flight updates when the component unmounts.
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Small header with clinic queue title and waiting patient count */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 pb-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
              TriageQ — Waiting Queue
            </h1>
            <p className="text-sm text-gray-600">
              Live clinic priority queue (refreshes every 5s)
            </p>
          </div>
          <div className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800">
            Waiting: <span className="font-semibold">{patients.length}</span>
          </div>
        </header>

        {/* Loading state */}
        {loading && (
          <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-600">
            Loading queue...
          </div>
        )}

        {/* Error state */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-md border border-red-300 bg-red-50 p-6 text-center text-sm font-medium text-red-700"
          >
            Could not load queue
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && patients.length === 0 && (
          <div className="rounded-md border border-gray-200 bg-white p-8 text-center text-sm text-gray-600">
            No patients waiting
          </div>
        )}

        {/* Responsive grid: 1 column on phones, 2 on tablets, 3 on desktops */}
        {!loading && !error && patients.length > 0 && (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {patients.map((patient) => {
              const targetMinutes = LEVEL_TARGETS[patient.level as Level];
              const levelLabel = LEVEL_LABELS[patient.level as Level];

              return (
                <Card
                  key={patient.id}
                  className={
                    patient.overdue
                      ? "border-2! border-red-500!"
                      : "border-gray-200"
                  }
                >
                  {/* Top row: patient name + Next up / Overdue markers */}
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-gray-900">
                        {patient.name}
                      </h2>
                      <p className="text-xs text-gray-500">{levelLabel}</p>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {patient.isNext && (
                        <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                          Next up
                        </span>
                      )}
                      {patient.overdue && (
                        <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">
                          Overdue
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Middle row: urgency LevelBadge + live WaitTimer */}
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <LevelBadge level={patient.level} />
                    <WaitTimer
                      arrivedAt={String(patient.arrivedAt)}
                      target={targetMinutes}
                    />
                  </div>

                  {/* Bottom row: wait ratio to 1 decimal place */}
                  <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-xs text-gray-600">
                    <span>Wait ratio</span>
                    <span
                      className={`font-mono font-semibold ${
                        patient.overdue ? "text-red-700" : "text-gray-800"
                      }`}
                    >
                      {patient.ratio.toFixed(1)}
                    </span>
                  </div>
                </Card>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
