import { payoutIfSellWins } from "@/app/engine/engineOne/exposureEngine";
import { NextResponse } from "next/server";


export async function GET() {
    const total = await payoutIfSellWins();

    return NextResponse.json({
        payoutIfSellWins: total
    });
}