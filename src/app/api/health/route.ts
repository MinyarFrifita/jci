import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Requête simple via Prisma pour garder la base de données Supabase active
    await prisma.user.findFirst({
      select: { id: true },
    });

    return NextResponse.json(
      { status: "ok", message: "Database is awake" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Health check error:", error);
    return NextResponse.json(
      { status: "error", message: "Database connection failed" },
      { status: 500 }
    );
  }
}
