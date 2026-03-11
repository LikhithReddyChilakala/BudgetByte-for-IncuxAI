import { NextResponse } from "next/server";

const FRANKFURTER_BASE_URL = "https://api.frankfurter.app";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const from = searchParams.get("from") || "USD";

    try {
        const res = await fetch(`${FRANKFURTER_BASE_URL}/latest?from=${from}`, {
            next: { revalidate: 3600 * 12 }, // Cache for 12 hours server side if applicable
        });

        if (!res.ok) {
            throw new Error(`Frankfurter API responded with ${res.status}`);
        }

        const data = await res.json();
        return NextResponse.json(data);
    } catch (error: any) {
        return NextResponse.json(
            { error: "Failed to fetch exchange rates", details: error.message },
            { status: 500 }
        );
    }
}
