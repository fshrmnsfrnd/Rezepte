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
      !("value" in body) ||
      typeof body.value !== "string" ||
      !body.value.trim()
    ) {
      return NextResponse.json(
        { error: "Item ist erforderlich" },
        { status: 400 }
      );
    }

    await db.run(
      "INSERT INTO UserCart (User_ID, Value) VALUES (?, ?)",
      [session.user.id, body.value.trim()]
    );

    return NextResponse.json(
      { message: "Item zum Warenkorb hinzugefügt" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Add to cart error:", error);
    return NextResponse.json(
      { error: "Fehler beim Hinzufügen zur Einkaufsliste" },
      { status: 500 }
    );
  }
}
