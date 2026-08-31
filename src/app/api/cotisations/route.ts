import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { isAdmin } from "@/lib/utils";
import { z } from "zod";

const cotisationSchema = z.object({
  montant: z.number().positive(),
  preuvePaiement: z.string().min(1),
  datePaiement: z.string().optional(),
  membreId: z.string().optional(),
});

// GET cotisations - filtered by role
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const userId = (session.user as { id?: string })?.id;
  const role = (session.user as { role?: string })?.role;

  const { searchParams } = new URL(req.url);
  const statut = searchParams.get("statut");
  const periode = searchParams.get("periode");

  const where: Record<string, unknown> = {};
  if (role === "MEMBRE") where.membreId = userId;
  if (statut) where.statut = statut;
  if (periode) {
    const now = new Date();
    if (periode === "mensuel") where.datePaiement = { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
    if (periode === "trimestriel") where.datePaiement = { gte: new Date(now.getFullYear(), now.getMonth() - 3, 1) };
    if (periode === "annuel") where.datePaiement = { gte: new Date(now.getFullYear(), 0, 1) };
  }

  const cotisations = await prisma.cotisation.findMany({
    where,
    include: {
      membre: { select: { id: true, nom: true, prenom: true, email: true } },
      validePar: { select: { id: true, nom: true, prenom: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(cotisations);
}

// POST - submit new cotisation (members)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const userId = (session.user as { id?: string })?.id!;

  const body = await req.json();
  const data = cotisationSchema.parse(body);

  let targetUserId = userId;
  const role = (session.user as { role?: string })?.role;
  if ((isAdmin(role) || role === "TRESORIER") && data.membreId) {
    targetUserId = data.membreId;
  }

  const cotisation = await prisma.cotisation.create({
    data: {
      membreId: targetUserId,
      montant: data.montant,
      preuvePaiement: data.preuvePaiement,
      datePaiement: data.datePaiement ? new Date(data.datePaiement) : new Date(),
      statut: "EN_ATTENTE",
    },
  });

  return NextResponse.json(cotisation, { status: 201 });
}

// PATCH - validate/reject (tresorier)
export async function PATCH(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  if (role !== "TRESORIER" && !isAdmin(role)) {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const { id, statut, commentaire } = await req.json();
  const userId = (session.user as { id?: string })?.id;

  const updated = await prisma.cotisation.update({
    where: { id },
    data: { statut, commentaire, valideParId: userId },
    include: {
      membre: { select: { id: true, nom: true, prenom: true, email: true } },
      validePar: { select: { id: true, nom: true, prenom: true } },
    },
  });

  return NextResponse.json(updated);
}
