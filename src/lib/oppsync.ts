import axios from "axios";
import { ProgramData } from "@/types";

type Opportunity = {
  id: string;
  title: string;
  organizer: string;
  start: string | null;
  end: string | null;
  deadline: string | null;
  domain: string;
  internship: "Yes" | "No" | "Unknown";
  recurring: "Yes" | "No" | "Unknown";
  skills: string;
  status: string;
  review: string;
  auto?: boolean;
  sourceUrl: string;
  applicationUrl: string;
  sourceCredit?: string;
  sourceCreditUrl?: string;
  updated: string;
};

// OppSync's names for domains SAC already lists, so each has one filter entry.
const domainNames: Record<string, string> = {
  "AI / ML": "AI/ML",
  "Software & IT": "IT",
  "Science & Research": "Research",
  Sustainability: "Sustainability/Climate Action",
  Other: "Miscellaneous",
};

const day = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
    : null;
const yesNo = (value: string) =>
  value === "Yes" ? true : value === "No" ? false : null;
const https = (url?: string) => (url?.startsWith("https://") ? url : undefined);
const soonest = (o: Opportunity) => o.deadline || o.start || "9999";

// Current opportunities from OppSync, soonest first. Returns none if OppSync is
// not configured or not reachable, so SAC's own list always still loads.
export async function getOppSyncPrograms(): Promise<ProgramData[]> {
  const url = process.env.OPPSYNC_URL;
  if (!url) return [];
  try {
    const { data } = await axios.get<{ opportunities: Opportunity[] }>(url, {
      timeout: 5000,
    });
    return data.opportunities
      .filter(
        (o) =>
          o.review !== "rejected" &&
          !["Completed", "Registration closed"].includes(o.status)
      )
      .sort((a, b) => soonest(a).localeCompare(soonest(b)))
      .map((o) => ({
        id: o.id,
        name: o.title,
        organization: o.organizer,
        start_date: day(o.start),
        end_date: day(o.end),
        prospective: yesNo(o.internship),
        domains: domainNames[o.domain] ?? o.domain,
        is_recurring: yesNo(o.recurring),
        skillsets: o.skills,
        created_at: o.updated,
        updated_at: o.updated,
        deadline: day(o.deadline),
        apply_url: https(o.applicationUrl) ?? https(o.sourceUrl),
        source_credit: o.sourceCredit,
        source_url: https(o.sourceCreditUrl),
        note:
          o.review === "approved"
            ? undefined
            : o.auto
              ? "Collected automatically, confirm on the official site"
              : "Unverified",
      }));
  } catch (error) {
    console.error("OppSync unavailable:", (error as Error).message);
    return [];
  }
}
