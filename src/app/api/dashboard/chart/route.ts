import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getLast6Months } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Non autorisé" }, { status: 401 });

  const months = getLast6Months();
  const data = await Promise.all(
    months.map(async (m) => {
      const start = new Date(m.year, m.month, 1);
      const end = new Date(m.year, m.month + 1, 0, 23, 59, 59);

      const [recettes, cotisations, depenses] = await Promise.all([
        prisma.recette.aggregate({ _sum: { montant: true }, where: { date: { gte: start, lte: end } } }),
        prisma.cotisation.aggregate({ _sum: { montant: true }, where: { statut: "VALIDE", datePaiement: { gte: start, lte: end } } }),
        prisma.depense.aggregate({ _sum: { montant: true }, where: { date: { gte: start, lte: end } } }),
      ]);

      return {
        label: m.label,
        recettes: (recettes._sum.montant || 0) + (cotisations._sum.montant || 0),
        depenses: depenses._sum.montant || 0,
      };
    })
  );

  return NextResponse.json(data);
}
