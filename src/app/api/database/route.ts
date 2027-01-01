import { NextResponse } from "next/server";

import axios from "axios";
import { ProgramData } from "@/types";
import { getOppSyncPrograms } from "@/lib/oppsync";

const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

export async function GET() {
  const [response, live] = await Promise.all([
    axios.get<ProgramData[]>(
      "https://discoverwithsac-bitspilani.in/2025/main/api/competitions/"
    ),
    getOppSyncPrograms(),
  ]);

  // A live entry replaces SAC's older row for the same programme.
  const liveNames = new Set(live.map((p) => key(p.name)));
  const existing = response.data.filter((p) => !liveNames.has(key(p.name)));

  // The page reverses this list, so live entries go last to appear first.
  return NextResponse.json([...existing, ...live.reverse()]);
}
