import { NextResponse } from "next/server";
import { fetchMarketData } from "@/app/engine/engineTwo/marketDataProvider";
import { normalizeMarketData } from "@/app/engine/engineTwo/marketDataNormalizer";
import { checkMarketDataQuality } from "@/app/engine/engineTwo/marketDataQualityProcessor";
import { processMarketDataState } from "@/app/engine/engineTwo/marketDataStateProcessor";
import { prepareCandleData } from "@/app/engine/engineTwo/candleDataPreparator";

export async function GET() {
  try {
    const rawData = await fetchMarketData();

    const normalizedData = normalizeMarketData(rawData);

    const quality = checkMarketDataQuality(normalizedData);

    if (!quality.isValid) {
        console.warn("Market data rejected:", {
          reason: quality.reason,
          dataAgeInSeconds: quality.dataAge / 1000,
          providerTime: new Date(normalizedData.timestamp).toISOString(),
          serverTime: new Date().toISOString(),
        });
      
        return NextResponse.json(
          {
            success: false,
            message: quality.reason,
            quality,
          },
          { status: 503 }
        );
      }
    const state = processMarketDataState(normalizedData);

    const candleData = state.accepted
      ? prepareCandleData(normalizedData)
      : null;
    
    return NextResponse.json({
      success: true,
      data: normalizedData,
      quality,
      state,
      candleData,
    });

  } catch (error) {
    console.error("Market data fetch failed:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Market data unavailable",
      },
      { status: 502 },
    );
  }
}
