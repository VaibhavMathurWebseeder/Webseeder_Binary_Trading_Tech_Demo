import { calculateFinancialLiability } from "@/app/engine/engineOne/exposureEngine";
import { NextResponse } from "next/server";

export async function GET() {
    const liability = await calculateFinancialLiability();

    return NextResponse.json(liability);
}