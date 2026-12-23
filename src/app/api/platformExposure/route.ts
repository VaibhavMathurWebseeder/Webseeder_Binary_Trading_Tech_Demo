import { NextResponse } from "next/server";
import { calculatePlatformExposure } from "@/app/engine/engineOne/exposureEngine";
export async function GET() {
  const exposure = await calculatePlatformExposure();

  return NextResponse.json(exposure);
}
