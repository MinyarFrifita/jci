import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET dashboard stats
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const periode = searchParams.get("periode");

  const dateFilter: Record<string, unknown> = {};
  if (periode) {
    const now = new Date();
    if (periode === "mensuel") dateFilter.gte = new Date(now.getFullYear(), now.getMonth(), 1);
    if (periode === "trimestriel") dateFilter.gte = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    if (periode === "annuel") dateFilter.gte = new Date(now.getFullYear(), 0, 1);
  }

  const [recettes, depenses, cotisationsValidees, cotisationsEnAttente, rapportsEnAttente] = await Promise.all([
    prisma.recette.aggregate({
      _sum: { montant: true },
      where: periode ? { date: dateFilter } : {},
    }),
    prisma.depense.aggregate({
      _sum: { montant: true },
      where: periode ? { date: dateFilter } : {},
    }),
    prisma.cotisation.aggregate({
      _sum: { montant: true },
      where: { statut: "VALIDE", ...(periode ? { datePaiement: dateFilter } : {}) },
    }),
    prisma.cotisation.count({ where: { statut: "EN_ATTENTE" } }),
    prisma.rapportProjet.count({ where: { statut: "SOUMIS" } }),
  ]);

  const totalRecettes = (recettes._sum.montant || 0) + (cotisationsValidees._sum.montant || 0);
  const totalDepenses = depenses._sum.montant || 0;

  return NextResponse.json({
    totalRecettes,
    totalDepenses,
    soldeNet: totalRecettes - totalDepenses,
    totalCotisations: cotisationsValidees._sum.montant || 0,
    cotisationsEnAttente,
    rapportsProjetsEnAttente: rapportsEnAttente,
  });
}
