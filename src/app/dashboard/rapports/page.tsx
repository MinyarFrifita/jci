"use client";
import { useEffect, useState } from "react";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Depense, Recette } from "@/types";

interface ReportData {
  totalRecettes: number;
  totalDepenses: number;
  soldeNet: number;
  depenses: Depense[];
  recettes: Recette[];
  rapportsProjets: any[];
}

export default function RapportsPage() {
  const [periode, setPeriode] = useState("annuel");
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"recettes" | "depenses" | "projets">("recettes");

  useEffect(() => { fetchAll(); }, [periode]);

  const fetchAll = async () => {
    setLoading(true);
    const q = periode ? `?periode=${periode}` : "";
    const [statsRes, depRes, recRes, projRes] = await Promise.all([
      fetch(`/api/dashboard${q}`).then((r) => r.json()),
      fetch(`/api/depenses?type=depenses${q ? "&" + q.slice(1) : ""}`).then((r) => r.json()),
      fetch(`/api/depenses?type=recettes${q ? "&" + q.slice(1) : ""}`).then((r) => r.json()),
      fetch("/api/rapports-projets").then((r) => r.json()),
    ]);
    setData({
      totalRecettes: statsRes.totalRecettes || 0,
      totalDepenses: statsRes.totalDepenses || 0,
      soldeNet: statsRes.soldeNet || 0,
      depenses: Array.isArray(depRes) ? depRes : [],
      recettes: Array.isArray(recRes) ? recRes : [],
      rapportsProjets: Array.isArray(projRes) ? projRes.filter((r: any) => r.statut === "APPROUVE") : [],
    });
    setLoading(false);
  };

  const handlePrint = () => window.print();

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h2>Rapports Financiers Globaux</h2>
          <p>Synthèse complète et traçable de toutes les opérations financières</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <select className="form-control" value={periode} onChange={(e) => setPeriode(e.target.value)} style={{ width: "auto" }}>
            <option value="">Toutes les périodes</option>
            <option value="mensuel">Ce mois</option>
            <option value="trimestriel">Ce trimestre</option>
            <option value="annuel">Cette année</option>
          </select>
          <button className="btn btn-secondary" onClick={handlePrint}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 16, height: 16 }}>
              <polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/>
              <rect x="6" y="14" width="12" height="8"/>
            </svg>
            Imprimer
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-center"><div className="spinner" /></div>
      ) : (
        <>
          {/* Summary Cards */}
          <div className="stats-grid" style={{ marginBottom: 28 }}>
            <div className="stat-card blue">
              <div className="stat-icon blue">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
              </div>
              <div className="stat-label">Total Recettes</div>
              <div className="stat-value" style={{ color: "var(--primary-light-blue)" }}>{formatCurrency(data?.totalRecettes || 0)}</div>
            </div>
            <div className="stat-card danger">
              <div className="stat-icon danger">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/></svg>
              </div>
              <div className="stat-label">Total Dépenses</div>
              <div className="stat-value" style={{ color: "var(--danger)" }}>{formatCurrency(data?.totalDepenses || 0)}</div>
            </div>
            <div className="stat-card" style={{ borderColor: (data?.soldeNet || 0) >= 0 ? "rgba(34,197,94,0.3)" : "rgba(239,68,68,0.3)" }}>
              <div className="stat-icon" style={{ background: (data?.soldeNet || 0) >= 0 ? "var(--success-bg)" : "var(--danger-bg)", color: (data?.soldeNet || 0) >= 0 ? "var(--success)" : "var(--danger)" }}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              </div>
              <div className="stat-label">Solde Net</div>
              <div className="stat-value" style={{ color: (data?.soldeNet || 0) >= 0 ? "var(--success)" : "var(--danger)" }}>
                {formatCurrency(data?.soldeNet || 0)}
              </div>
            </div>
            <div className="stat-card teal">
              <div className="stat-icon teal">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>
              </div>
              <div className="stat-label">Rapports Projets</div>
              <div className="stat-value" style={{ color: "var(--accent-teal)" }}>{data?.rapportsProjets.length}</div>
              <div className="stat-meta">Approuvés & intégrés</div>
            </div>
          </div>

          {/* Progress */}
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="card-header">
              <div className="card-title">Taux d'utilisation du budget</div>
              <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-secondary)" }}>
                {data?.totalRecettes ? Math.round((data.totalDepenses / data.totalRecettes) * 100) : 0}%
              </span>
            </div>
            <div className="progress-bar-wrap">
              <div className="progress-bar" style={{
                width: `${Math.min(100, data?.totalRecettes ? (data.totalDepenses / data.totalRecettes) * 100 : 0)}%`,
                background: (data?.soldeNet || 0) < 0 ? "linear-gradient(90deg, var(--danger), #dc2626)" : undefined
              }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 12, color: "var(--text-muted)" }}>
              <span>Dépenses: {formatCurrency(data?.totalDepenses || 0)}</span>
              <span>Budget: {formatCurrency(data?.totalRecettes || 0)}</span>
            </div>
          </div>

          {/* Detail Tables */}
          <div className="tabs">
            <button className={`tab-btn${activeTab === "recettes" ? " active" : ""}`} onClick={() => setActiveTab("recettes")}>
              📈 Recettes ({data?.recettes.length})
            </button>
            <button className={`tab-btn${activeTab === "depenses" ? " active" : ""}`} onClick={() => setActiveTab("depenses")}>
              📉 Dépenses ({data?.depenses.length})
            </button>
            <button className={`tab-btn${activeTab === "projets" ? " active" : ""}`} onClick={() => setActiveTab("projets")}>
              📋 Projets Approuvés ({data?.rapportsProjets.length})
            </button>
          </div>

          <div className="table-card">
            {activeTab === "recettes" && (
              <table className="data-table">
                <thead>
                  <tr><th>Description</th><th>Source</th><th>Date</th><th>Enregistré par</th><th>Montant</th><th>Justificatif</th></tr>
                </thead>
                <tbody>
                  {(data?.recettes || []).length === 0 ? (
                    <tr><td colSpan={6}><div className="table-empty"><p>Aucune recette</p></div></td></tr>
                  ) : (data?.recettes || []).map((r: any) => (
                    <tr key={r.id}>
                      <td>{r.description}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{r.source || "—"}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(r.date)}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{r.creePar?.prenom} {r.creePar?.nom}</td>
                      <td><span className="amount-positive">{formatCurrency(r.montant)}</span></td>
                      <td>{r.justificatif ? <a href={r.justificatif} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">📎 Voir</a> : <span style={{color: "var(--text-muted)"}}>—</span>}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} style={{ fontWeight: 700, textAlign: "right", padding: "12px 16px", borderTop: "2px solid var(--border)" }}>Total Recettes:</td>
                    <td style={{ fontWeight: 800, fontSize: 16, color: "var(--success)", padding: "12px 16px", borderTop: "2px solid var(--border)" }}>
                      {formatCurrency(data?.recettes.reduce((s, r) => s + r.montant, 0) || 0)}
                    </td>
                    <td style={{ borderTop: "2px solid var(--border)" }} />
                  </tr>
                </tfoot>
              </table>
            )}

            {activeTab === "depenses" && (
              <table className="data-table">
                <thead>
                  <tr><th>Description</th><th>Projet</th><th>Date</th><th>Enregistré par</th><th>Montant</th><th>Justificatif</th></tr>
                </thead>
                <tbody>
                  {(data?.depenses || []).length === 0 ? (
                    <tr><td colSpan={6}><div className="table-empty"><p>Aucune dépense</p></div></td></tr>
                  ) : (data?.depenses || []).map((d) => (
                    <tr key={d.id}>
                      <td>{d.description}</td>
                      <td style={{ fontSize: 13 }}>{d.projet?.nom || <span style={{ color: "var(--text-muted)" }}>—</span>}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(d.date)}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{d.creePar?.prenom} {d.creePar?.nom}</td>
                      <td><span className="amount-negative">{formatCurrency(d.montant)}</span></td>
                      <td>{d.justificatif ? <a href={d.justificatif} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">📎 Voir</a> : <span style={{color: "var(--text-muted)"}}>—</span>}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={4} style={{ fontWeight: 700, textAlign: "right", padding: "12px 16px", borderTop: "2px solid var(--border)" }}>Total Dépenses:</td>
                    <td style={{ fontWeight: 800, fontSize: 16, color: "var(--danger)", padding: "12px 16px", borderTop: "2px solid var(--border)" }}>
                      {formatCurrency(data?.depenses.reduce((s, d) => s + d.montant, 0) || 0)}
                    </td>
                    <td style={{ borderTop: "2px solid var(--border)" }} />
                  </tr>
                </tfoot>
              </table>
            )}

            {activeTab === "projets" && (
              <table className="data-table">
                <thead>
                  <tr><th>Projet</th><th>Date</th><th>Total Revenus</th><th>Total Dépenses</th><th>Solde</th></tr>
                </thead>
                <tbody>
                  {(data?.rapportsProjets || []).length === 0 ? (
                    <tr><td colSpan={5}><div className="table-empty"><p>Aucun rapport de projet approuvé</p></div></td></tr>
                  ) : (data?.rapportsProjets || []).map((r: any) => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.projet?.nom}</td>
                      <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(r.createdAt)}</td>
                      <td><span className="amount-positive">{formatCurrency(r.totalRevenus)}</span></td>
                      <td><span className="amount-negative">{formatCurrency(r.totalDepenses)}</span></td>
                      <td>
                        <span style={{ color: r.totalRevenus - r.totalDepenses >= 0 ? "var(--success)" : "var(--danger)", fontWeight: 700 }}>
                          {formatCurrency(r.totalRevenus - r.totalDepenses)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  );
}
