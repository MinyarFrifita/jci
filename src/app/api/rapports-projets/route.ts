import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/utils";
import { z } from "zod";

const rapportSchema = z.object({
  projetId: z.string().min(1),
  totalRevenus: z.number().min(0),
  totalDepenses: z.number().min(0),
  details: z.string().min(1),
  piecesJointes: z.string().optional(),
});

// GET rapports projets
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  const userId = (session.user as { id?: string })?.id;

  const where: Record<string, unknown> = {};
  if (role === "DIRECTEUR_PROJET") where.soumisParId = userId;

  const rapports = await prisma.rapportProjet.findMany({
    where,
    include: {
      projet: { select: { id: true, nom: true } },
      soumisPar: { select: { id: true, nom: true, prenom: true } },
      validePar: { select: { id: true, nom: true, prenom: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(rapports);
}

// POST - directeur submits rapport
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  if (!["DIRECTEUR_PROJET", "ADMIN", "SUPER_ADMIN"].includes(role || "")) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }
  const userId = (session.user as { id?: string })?.id!;
  const body = await req.json();
  const data = rapportSchema.parse(body);

  const rapport = await prisma.rapportProjet.create({
    data: { ...data, soumisParId: userId, statut: "SOUMIS" },
  });
  return NextResponse.json(rapport, { status: 201 });
}

// PATCH - admin validates/rejects rapport
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  if (!isAdmin(role) && role !== "TRESORIER") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const { id, statut, commentaire } = await req.json();
  const userId = (session.user as { id?: string })?.id;

  const updated = await prisma.rapportProjet.update({
    where: { id },
    data: { statut, commentaire, valideParId: userId },
    include: {
      projet: { select: { id: true, nom: true } },
      soumisPar: { select: { id: true, nom: true, prenom: true } },
      validePar: { select: { id: true, nom: true, prenom: true } },
    },
  });
  return NextResponse.json(updated);
}
