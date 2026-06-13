import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// GET all users (admin only)
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  if (role !== "ADMIN") return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const users = await prisma.user.findMany({
    select: { id: true, nom: true, prenom: true, email: true, role: true, actif: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(users);
}

// PATCH update user role/status
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const currentRole = (session.user as { role?: string })?.role;
  if (currentRole !== "ADMIN") return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const { id, role, actif } = await req.json();
  const updated = await prisma.user.update({
    where: { id },
    data: { ...(role && { role }), ...(actif !== undefined && { actif }) },
    select: { id: true, nom: true, prenom: true, email: true, role: true, actif: true },
  });
  return NextResponse.json(updated);
}
