import { NextResponse } from "next/server";
import { totalSellInvestment } from "../../engine/engineOne/exposureEngine"

export async function GET() {
    const total = await totalSellInvestment()

    return NextResponse.json({
        totalSellInvestment: total
    });
}