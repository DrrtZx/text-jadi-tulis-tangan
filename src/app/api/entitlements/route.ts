import { NextResponse } from "next/server";
import { FEATURE_MIN_TIER, type GatedFeature } from "@/lib/types";
import type { EntitlementsResponse } from "@/lib/types";

export async function GET() {
  const features = Object.keys(FEATURE_MIN_TIER).reduce(
    (acc, key) => {
      acc[key as GatedFeature] = true;
      return acc;
    },
    {} as Record<GatedFeature, boolean>,
  );

  const payload: EntitlementsResponse = {
    planCode: "FREE",
    creditsRemaining: 999999,
    aiCreditsRemaining: 999999,
    maxPagesPerDocument: 1000,
    features,
  };

  return NextResponse.json(payload);
}
