import { NextResponse } from "next/server";
import { payoutIfBuyWins } from "../../engine/engineOne/exposureEngine"

export async function GET() {
    const total = await payoutIfBuyWins();

    return NextResponse.json({
        payoutIfBuyWins: total
    });
}