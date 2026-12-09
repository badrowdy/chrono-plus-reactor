import { NextResponse } from "next/server";

type AnomalyKey = "zero-inbox" | "infinite-espresso" | "silent-standup";

interface PingItem {
  id: string;
  codename: string;
  anomaly: AnomalyKey;
  note: string;
  createdAt: string;
}

// In-memory state for quick local & serverless demoing; swap for a DB in production
const counts: Record<AnomalyKey, number> = {
  "zero-inbox": 4,
  "infinite-espresso": 7,
  "silent-standup": 2,
};

const pings: PingItem[] = [
  {
    id: "init-1",
    codename: "Agent K",
    anomaly: "infinite-espresso",
    note: "Third cup before 10 AM—time is bending.",
    createdAt: new Date().toISOString(),
  },
];

export async function GET() {
  return NextResponse.json({ counts, pings });
}

export async function POST(request: Request) {
  const body = await request.json();
  const anomaly = body?.anomaly as AnomalyKey;
  const codename = String(body?.codename || "Anonymous Operative").slice(0, 32);
  const note = String(body?.note || "Timeline shifted.").slice(0, 120);

  if (!anomaly || !(anomaly in counts)) {
    return NextResponse.json({ error: "Invalid anomaly" }, { status: 400 });
  }

  counts[anomaly] += 1;
  const newPing: PingItem = {
    id: crypto.randomUUID(),
    codename,
    anomaly,
    note,
    createdAt: new Date().toISOString(),
  };
  pings.unshift(newPing);
  if (pings.length > 15) pings.pop();

  return NextResponse.json({ counts, pings, latest: newPing }, { status: 201 });
}