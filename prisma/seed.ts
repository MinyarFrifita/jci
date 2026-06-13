import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@jci-benguerdane.tn" },
    update: {},
    create: {
      nom: "Administrateur",
      prenom: "JCI",
      email: "admin@jci-benguerdane.tn",
      password: adminPassword,
      role: "ADMIN",
    },
  });

  // Create treasurer
  const tresoPassword = await bcrypt.hash("treso123", 12);
  const tresorier = await prisma.user.upsert({
    where: { email: "tresorier@jci-benguerdane.tn" },
    update: {},
    create: {
      nom: "Ben Ali",
      prenom: "Ahmed",
      email: "tresorier@jci-benguerdane.tn",
      password: tresoPassword,
      role: "TRESORIER",
    },
  });

  // Create project director
  const dirPassword = await bcrypt.hash("dir123", 12);
  const directeur = await prisma.user.upsert({
    where: { email: "directeur@jci-benguerdane.tn" },
    update: {},
    create: {
      nom: "Trabelsi",
      prenom: "Sami",
      email: "directeur@jci-benguerdane.tn",
      password: dirPassword,
      role: "DIRECTEUR_PROJET",
    },
  });

  // Create members
  const membrePassword = await bcrypt.hash("membre123", 12);
  const membre1 = await prisma.user.upsert({
    where: { email: "membre1@jci-benguerdane.tn" },
    update: {},
    create: {
      nom: "Mansouri",
      prenom: "Fatma",
      email: "membre1@jci-benguerdane.tn",
      password: membrePassword,
      role: "MEMBRE",
    },
  });

  const membre2 = await prisma.user.upsert({
    where: { email: "membre2@jci-benguerdane.tn" },
    update: {},
    create: {
      nom: "Chaabane",
      prenom: "Mohamed",
      email: "membre2@jci-benguerdane.tn",
      password: membrePassword,
      role: "MEMBRE",
    },
  });

  // Create projects
  const projet1 = await prisma.projet.upsert({
    where: { id: "projet-1" },
    update: {},
    create: {
      id: "projet-1",
      nom: "Forum de l'Emploi 2024",
      description: "Organisation du forum annuel de l'emploi à Ben Guerdane",
      directeurId: directeur.id,
      dateDebut: new Date("2024-01-15"),
      dateFin: new Date("2024-03-30"),
    },
  });

  const projet2 = await prisma.projet.upsert({
    where: { id: "projet-2" },
    update: {},
    create: {
      id: "projet-2",
      nom: "Campagne de Sensibilisation",
      description: "Campagne de sensibilisation à la citoyenneté active",
      directeurId: directeur.id,
      dateDebut: new Date("2024-04-01"),
    },
  });

  // Create cotisations
  await prisma.cotisation.createMany({
    data: [
      {
        membreId: membre1.id,
        montant: 50,
        preuvePaiement: "/uploads/sample-proof.pdf",
        statut: "VALIDE",
        valideParId: tresorier.id,
        datePaiement: new Date("2024-01-10"),
      },
      {
        membreId: membre2.id,
        montant: 50,
        preuvePaiement: "/uploads/sample-proof.pdf",
        statut: "EN_ATTENTE",
        datePaiement: new Date("2024-02-05"),
      },
    ],
  });

  // Create recettes
  await prisma.recette.createMany({
    data: [
      {
        montant: 1500,
        description: "Subvention municipalité",
        source: "Municipalité de Ben Guerdane",
        justificatif: "/uploads/sample-proof.pdf",
        creeParId: tresorier.id,
        date: new Date("2024-01-20"),
      },
      {
        montant: 800,
        description: "Sponsoring entreprise locale",
        source: "BIAT Ben Guerdane",
        justificatif: "/uploads/sample-proof.pdf",
        creeParId: tresorier.id,
        date: new Date("2024-02-10"),
      },
      {
        montant: 350,
        description: "Cotisations membres Q1",
        source: "Membres",
        justificatif: "/uploads/sample-proof.pdf",
        creeParId: tresorier.id,
        date: new Date("2024-03-01"),
      },
    ],
  });

  // Create depenses
  await prisma.depense.createMany({
    data: [
      {
        montant: 200,
        description: "Location salle réunion",
        projetId: projet1.id,
        justificatif: "/uploads/sample-proof.pdf",
        creeParId: tresorier.id,
        date: new Date("2024-01-25"),
      },
      {
        montant: 150,
        description: "Impression flyers et bannières",
        projetId: projet1.id,
        justificatif: "/uploads/sample-proof.pdf",
        creeParId: tresorier.id,
        date: new Date("2024-02-01"),
      },
      {
        montant: 300,
        description: "Café et restauration réunion",
        justificatif: "/uploads/sample-proof.pdf",
        creeParId: tresorier.id,
        date: new Date("2024-02-15"),
      },
    ],
  });

  // Create a project report
  await prisma.rapportProjet.create({
    data: {
      projetId: projet1.id,
      soumisParId: directeur.id,
      totalRevenus: 2000,
      totalDepenses: 650,
      details: JSON.stringify({
        revenus: [
          { description: "Inscriptions participants", montant: 1200 },
          { description: "Sponsoring", montant: 800 },
        ],
        depenses: [
          { description: "Location salle", montant: 200 },
          { description: "Communication", montant: 150 },
          { description: "Restauration", montant: 300 },
        ],
      }),
      statut: "SOUMIS",
    },
  });

  console.log("✅ Database seeded successfully!");
  console.log("\n📋 Demo accounts:");
  console.log("  Admin:     admin@jci-benguerdane.tn / admin123");
  console.log("  Trésorier: tresorier@jci-benguerdane.tn / treso123");
  console.log("  Directeur: directeur@jci-benguerdane.tn / dir123");
  console.log("  Membre:    membre1@jci-benguerdane.tn / membre123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
