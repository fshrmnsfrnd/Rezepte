import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Nicht authentifiziert" },
        { status: 401 }
      );
    }

    const result = await db.all("SELECT Key, Value FROM UserCart WHERE User_ID = ? ORDER BY Key", [session.user.id]) as { Key: number; Value: string }[];

    return NextResponse.json({ value: result }, { status: 200 });

  } catch (error) {
    console.error("Fetch cart error:", error);
    return NextResponse.json(
      { error: "Fehler beim abrufen der Einkaufsliste" },
      { status: 500 }
    );
  }
}
