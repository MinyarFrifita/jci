"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { getRoleLabel } from "@/lib/utils";

const navItems = [
  {
    section: "Principal",
    items: [
      {
        label: "Tableau de bord",
        href: "/dashboard",
        roles: ["SUPER_ADMIN", "ADMIN", "TRESORIER", "DIRECTEUR_PROJET", "MEMBRE_TITULAIRE"],
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
          </svg>
        ),
      },
    ],
  },
  {
    section: "Finances",
    items: [
      {
        label: "Cotisations",
        href: "/dashboard/cotisations",
        roles: ["SUPER_ADMIN", "ADMIN", "TRESORIER", "MEMBRE_TITULAIRE", "MEMBRE_OBSERVATIF"],
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="5" width="20" height="14" rx="2"/>
            <line x1="2" y1="10" x2="22" y2="10"/>
          </svg>
        ),
      },
      {
        label: "Dépenses & Recettes",
        href: "/dashboard/depenses",
        roles: ["SUPER_ADMIN", "ADMIN", "TRESORIER"],
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="1" x2="12" y2="23"/>
            <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
          </svg>
        ),
      },
      {
        label: "Rapports Projets",
        href: "/dashboard/projets",
        roles: ["SUPER_ADMIN", "ADMIN", "TRESORIER", "DIRECTEUR_PROJET"],
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
          </svg>
        ),
      },
      {
        label: "Rapports Financiers",
        href: "/dashboard/rapports",
        roles: ["SUPER_ADMIN", "ADMIN", "TRESORIER"],
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
          </svg>
        ),
      },
    ],
  },
  {
    section: "Administration",
    items: [
      {
        label: "Utilisateurs",
        href: "/dashboard/utilisateurs",
        roles: ["SUPER_ADMIN", "ADMIN"],
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
        ),
      },
    ],
  },
  {
    section: "Compte",
    items: [
      {
        label: "Mon Profil",
        href: "/dashboard/profil",
        roles: ["SUPER_ADMIN", "ADMIN", "TRESORIER", "DIRECTEUR_PROJET", "MEMBRE_TITULAIRE", "MEMBRE_OBSERVATIF"],
        icon: (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        ),
      },
    ],
  },
];

export default function Sidebar({ isOpen, setIsOpen }: { isOpen?: boolean, setIsOpen?: (v: boolean) => void }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "MEMBRE_OBSERVATIF";
  const name = session?.user?.name || "";
  const initials = name.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase();

  return (
    <aside className={`sidebar ${isOpen ? "open" : ""}`}>
      <div className="sidebar-logo">
        <div style={{
          width: 40, height: 40,
          background: "linear-gradient(135deg, #0072CE, #00A3E0)",
          borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, fontWeight: 900, color: "white", flexShrink: 0,
        }}>JCI</div>
        <div className="sidebar-logo-text">
          <span>Ben Guerdane</span>
          <span>Gestion Financière</span>
        </div>
      </div>

      {navItems.map((section) => {
        const visible = section.items.filter((item) => item.roles.includes(role));
        if (visible.length === 0) return null;
        return (
          <div key={section.section} className="sidebar-section">
            <div className="sidebar-section-title">{section.section}</div>
            <ul className="sidebar-nav">
              {visible.map((item) => {
                const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                return (
                  <li key={item.href}>
                    <Link href={item.href} className={`sidebar-link${isActive ? " active" : ""}`}>
                      {item.icon}
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">{initials}</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">{name}</div>
            <div className="sidebar-user-role">{getRoleLabel(role)}</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
