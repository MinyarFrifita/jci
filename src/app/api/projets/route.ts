import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/utils";

// GET projects list
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  const userId = (session.user as { id?: string })?.id;

  const where: Record<string, unknown> = {};
  if (role === "DIRECTEUR_PROJET") where.directeurId = userId;

  const projets = await prisma.projet.findMany({
    where,
    include: { directeur: { select: { id: true, nom: true, prenom: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(projets);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  if (!isAdmin(role)) return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const { nom, description, directeurId, dateDebut, dateFin } = await req.json();
  const projet = await prisma.projet.create({
    data: { nom, description, directeurId, dateDebut: new Date(dateDebut), dateFin: dateFin ? new Date(dateFin) : null },
  });
  return NextResponse.json(projet, { status: 201 });
}
