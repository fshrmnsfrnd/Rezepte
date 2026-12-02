import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(request: NextRequest) {
    try {
        const session = await auth.api.getSession({ headers: request.headers });
        if (!session?.user?.id) {
            return NextResponse.json(
                { error: "Nicht authentifiziert" },
                { status: 401 }
            );
        }

        const body: unknown = await request.json();
        if (
            typeof body !== "object" ||
            body === null ||
            !("entryKey" in body) ||
            typeof body.entryKey !== "number" ||
            !Number.isInteger(body.entryKey)
        ) {
            return NextResponse.json(
                { error: "entryKey ist erforderlich" },
                { status: 400 }
            );
        }

        await db.run(
            "DELETE FROM UserCart WHERE User_ID = ? AND Key = ?",
            [session.user.id, body.entryKey]
        );

        return NextResponse.json(
            { message: "Item aus Warenkorb entfernt" },
            { status: 200 }
        );
    } catch (error) {
        console.error("Remove from cart error:", error);
        return NextResponse.json(
            { error: "Fehler beim Entfernen aus der Einkaufsliste" },
            { status: 500 }
        );
    }
}
