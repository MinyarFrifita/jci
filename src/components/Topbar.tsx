"use client";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

const pageTitles: Record<string, string> = {
  "/dashboard": "Tableau de bord",
  "/dashboard/cotisations": "Gestion des Cotisations",
  "/dashboard/depenses": "Dépenses & Recettes",
  "/dashboard/rapports": "Rapports Financiers",
  "/dashboard/projets": "Rapports de Projets",
  "/dashboard/utilisateurs": "Gestion des Utilisateurs",
  "/dashboard/profil": "Mon Profil",
};

export default function Topbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const title = pageTitles[pathname] || "JCI Plateforme";
  const today = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <header className="topbar">
      <div style={{ display: "flex", alignItems: "center" }}>
        <button className="topbar-menu-btn" onClick={onMenuClick}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
        <div className="topbar-title">
          {title}
          <span style={{ display: "block", fontSize: 12, color: "var(--text-muted)", fontWeight: 400, marginTop: 2 }}>
            {today.charAt(0).toUpperCase() + today.slice(1)}
          </span>
        </div>
      </div>
      <div className="topbar-actions">
        <div style={{ fontSize: 13, color: "var(--text-secondary)", marginRight: 4 }} className="hide-on-mobile">
          Bonjour, <strong style={{ color: "var(--text-primary)" }}>{session?.user?.name?.split(" ")[0]}</strong>
        </div>
        <button
          id="logout-btn"
          className="logout-btn"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
          <span className="hide-on-mobile">Déconnexion</span>
        </button>
      </div>
    </header>
  );
}
