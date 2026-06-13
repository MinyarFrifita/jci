import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const depenseSchema = z.object({
  montant: z.number().positive(),
  description: z.string().min(1),
  date: z.string(),
  projetId: z.string().optional(),
  justificatif: z.string().min(1, "Un justificatif est obligatoire"),
});

const recetteSchema = z.object({
  montant: z.number().positive(),
  description: z.string().min(1),
  source: z.string().optional(),
  date: z.string(),
  justificatif: z.string().min(1, "Un justificatif est obligatoire"),
});

// GET depenses
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  if (role !== "TRESORIER" && role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type") || "depenses";
  const periode = searchParams.get("periode");
  const projetId = searchParams.get("projetId");

  if (type === "recettes") {
    const where: Record<string, unknown> = {};
    if (periode) {
      const now = new Date();
      if (periode === "mensuel") where.date = { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
      if (periode === "trimestriel") where.date = { gte: new Date(now.getFullYear(), now.getMonth() - 3, 1) };
      if (periode === "annuel") where.date = { gte: new Date(now.getFullYear(), 0, 1) };
    }
    const recettes = await prisma.recette.findMany({
      where,
      include: { creePar: { select: { id: true, nom: true, prenom: true } } },
      orderBy: { date: "desc" },
    });
    return NextResponse.json(recettes);
  }

  const where: Record<string, unknown> = {};
  if (projetId) where.projetId = projetId;
  if (periode) {
    const now = new Date();
    if (periode === "mensuel") where.date = { gte: new Date(now.getFullYear(), now.getMonth(), 1) };
    if (periode === "trimestriel") where.date = { gte: new Date(now.getFullYear(), now.getMonth() - 3, 1) };
    if (periode === "annuel") where.date = { gte: new Date(now.getFullYear(), 0, 1) };
  }

  const depenses = await prisma.depense.findMany({
    where,
    include: {
      creePar: { select: { id: true, nom: true, prenom: true } },
      projet: { select: { id: true, nom: true } },
    },
    orderBy: { date: "desc" },
  });
  return NextResponse.json(depenses);
}

// POST depense or recette
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  if (role !== "TRESORIER" && role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const userId = (session.user as { id?: string })?.id!;
  const body = await req.json();
  const { type, ...rest } = body;

  if (type === "recette") {
    const data = recetteSchema.parse(rest);
    const recette = await prisma.recette.create({
      data: { ...data, date: new Date(data.date), creeParId: userId },
    });
    return NextResponse.json(recette, { status: 201 });
  }

  const data = depenseSchema.parse(rest);
  const depense = await prisma.depense.create({
    data: {
      montant: data.montant,
      description: data.description,
      date: new Date(data.date),
      projetId: data.projetId || null,
      justificatif: data.justificatif,
      creeParId: userId,
    },
  });
  return NextResponse.json(depense, { status: 201 });
}

// DELETE depense or recette
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  const role = (session.user as { role?: string })?.role;
  if (role !== "TRESORIER" && role !== "ADMIN") {
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });
  }

  const { id, type } = await req.json();
  if (type === "recette") {
    await prisma.recette.delete({ where: { id } });
  } else {
    await prisma.depense.delete({ where: { id } });
  }
  return NextResponse.json({ success: true });
}
