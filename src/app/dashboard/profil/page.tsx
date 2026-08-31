"use client";
import { useSession } from "next-auth/react";
import { useState } from "react";
import { getRoleLabel } from "@/lib/utils";

export default function ProfilPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "MEMBRE";
  const name = session?.user?.name || "";
  const email = session?.user?.email || "";
  const initials = name.split(" ").map((n: string) => n[0]).join("").substring(0, 2).toUpperCase();

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const permissions: Record<string, string[]> = {
    SUPER_ADMIN: [
      "Accès complet et illimité à toutes les fonctionnalités",
      "Gestion des utilisateurs et des rôles",
      "Compte protégé — ne peut pas être modifié ou supprimé",
      "Validation des rapports de projets",
      "Consultation de tous les rapports financiers",
    ],
    ADMIN: [
      "Accès complet à toutes les fonctionnalités",
      "Gestion des utilisateurs et des rôles",
      "Validation des rapports de projets",
      "Consultation de tous les rapports financiers",
    ],
    TRESORIER: [
      "Validation et rejet des cotisations",
      "Gestion des dépenses et recettes",
      "Génération de rapports financiers",
      "Consultation de tous les données financières",
    ],
    DIRECTEUR_PROJET: [
      "Soumission de rapports financiers de projets",
      "Suivi de l'état d'approbation des rapports",
      "Consultation des projets associés",
    ],
    MEMBRE: [
      "Soumission de cotisations",
      "Consultation de l'historique de ses cotisations",
      "Gestion de son profil personnel",
    ],
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h2>Mon Profil</h2>
          <p>Informations de votre compte et permissions</p>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Profile Info */}
        <div className="card">
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <div style={{
              width: 80, height: 80,
              borderRadius: "50%",
              background: "linear-gradient(135deg, var(--primary-blue), var(--accent-teal))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 28, fontWeight: 800, color: "white",
              margin: "0 auto 16px",
              boxShadow: "0 8px 24px rgba(0,114,206,0.3)",
            }}>
              {initials}
            </div>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>{name}</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>{email}</p>
            <div style={{ marginTop: 12 }}>
              <span className={`badge ${role === "SUPER_ADMIN" ? "badge-danger" : role === "ADMIN" ? "badge-warning" : role === "TRESORIER" ? "badge-info" : "badge-teal"}`}
                style={{ fontSize: 13, padding: "5px 14px" }}>
                {getRoleLabel(role)}
              </span>
            </div>
          </div>

          <div className="divider" />

          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>
              Vos Permissions
            </div>
            <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: 10 }}>
              {(permissions[role] || []).map((p, i) => (
                <li key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, fontSize: 14, color: "var(--text-secondary)" }}>
                  <span style={{ color: "var(--success)", marginTop: 1, flexShrink: 0 }}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: 16, height: 16 }}>
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Security */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Sécurité du compte
            </div>
          </div>

          {msg && (
            <div className={`alert ${msg.type === "success" ? "alert-success" : "alert-error"}`} style={{ marginBottom: 20 }}>
              {msg.text}
            </div>
          )}

          <form onSubmit={async (e) => {
            e.preventDefault();
            setMsg(null);
            if (newPassword !== confirmPassword) {
              setMsg({ type: "error", text: "Les mots de passe ne correspondent pas." });
              return;
            }
            setMsg({ type: "success", text: "Fonctionnalité de changement de mot de passe disponible via l'administrateur." });
          }}>
            <div className="form-group">
              <label className="form-label">Ancien mot de passe</label>
              <input type="password" className="form-control" placeholder="••••••••"
                value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Nouveau mot de passe</label>
              <input type="password" className="form-control" placeholder="Min. 6 caractères"
                value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Confirmer le nouveau mot de passe</label>
              <input type="password" className="form-control" placeholder="Répétez le mot de passe"
                value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
              Changer le mot de passe
            </button>
          </form>

          <div className="divider" />

          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 16 }}>
              Plateforme JCI
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Organisation", value: "JCI Ben Guerdane" },
                { label: "Session", value: "Sécurisée (JWT)" },
                { label: "Accès", value: "Navigateur Web" },
              ].map((item) => (
                <div key={item.label} style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
                  <span style={{ color: "var(--text-secondary)" }}>{item.label}</span>
                  <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
