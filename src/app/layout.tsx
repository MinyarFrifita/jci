import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "JCI Ben Guerdane – Plateforme de Gestion Financière",
  description:
    "Plateforme digitale de gestion financière de JCI Ben Guerdane. Suivi des cotisations, dépenses, recettes et rapports financiers.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
