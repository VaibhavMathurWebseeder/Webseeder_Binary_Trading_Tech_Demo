import { NextResponse } from "next/server";
import { processExposureData } from "../../engine/engineTwo/exposureProcessor"

export async function GET() {
  try {
    const data = await processExposureData();

    return NextResponse.json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Exposure processing failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Exposure processing failed",
      },
      { status: 500 }
    );
  }
}