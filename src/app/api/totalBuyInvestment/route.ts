import { NextResponse } from "next/server";
import { totalBuyInvestment } from "../../engine/engineOne/exposureEngine"

export async function GET() {
    const total = await totalBuyInvestment();

    return NextResponse.json({
        totalBuyInvestment: total
    });
}