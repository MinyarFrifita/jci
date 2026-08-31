"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { formatCurrency, formatDate } from "@/lib/utils";
import FileUpload from "@/components/FileUpload";
import type { Depense, Recette, Projet } from "@/types";
import { exportTableToPDF } from "@/lib/exportPdf";

type Tab = "depenses" | "recettes";

export default function DepensesPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "MEMBRE";

  const [tab, setTab] = useState<Tab>("depenses");
  const [depenses, setDepenses] = useState<Depense[]>([]);
  const [recettes, setRecettes] = useState<Recette[]>([]);
  const [projets, setProjets] = useState<Projet[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [filterPeriode, setFilterPeriode] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<{id: string, type: string} | null>(null);

  const [form, setForm] = useState({
    montant: "", description: "", date: new Date().toISOString().split("T")[0],
    projetId: "", source: "", justificatif: "",
  });

  useEffect(() => {
    fetchData();
    fetchProjets();
  }, [filterPeriode, tab]);

  const fetchData = async () => {
    setLoading(true);
    const q = filterPeriode ? `&periode=${filterPeriode}` : "";
    const res = await fetch(`/api/depenses?type=${tab}${q}`);
    const data = await res.json();
    if (tab === "depenses") setDepenses(Array.isArray(data) ? data : []);
    else setRecettes(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const fetchProjets = async () => {
    const res = await fetch("/api/projets");
    const data = await res.json();
    setProjets(Array.isArray(data) ? data : []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormError("");
    if (!form.montant || parseFloat(form.montant) <= 0) { setFormError("Montant invalide."); return; }
    setSubmitting(true);

    const body = {
      type: tab === "depenses" ? "depense" : "recette",
      montant: parseFloat(form.montant),
      description: form.description,
      date: form.date,
      ...(tab === "depenses" && form.projetId && form.projetId !== "AUTRE" ? { projetId: form.projetId } : {}),
      ...(tab === "recettes" ? { source: form.source } : {}),
      justificatif: form.justificatif,
    };

    const res = await fetch("/api/depenses", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
    });

    if (res.ok) {
      setShowModal(false);
      setForm({ montant: "", description: "", date: new Date().toISOString().split("T")[0], projetId: "", source: "", justificatif: "" });
      fetchData();
    } else {
      const data = await res.json();
      setFormError(data.error || "Erreur lors de l'enregistrement.");
    }
    setSubmitting(false);
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    await fetch("/api/depenses", {
      method: "DELETE", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: deleteConfirm.id, type: deleteConfirm.type }),
    });
    setDeleteConfirm(null);
    fetchData();
  };

  const totalDepenses = depenses.reduce((s, d) => s + d.montant, 0);
  const totalRecettes = recettes.reduce((s, r) => s + r.montant, 0);

  const handleExportPDF = () => {
    if (tab === "depenses") {
      exportTableToPDF(
        "Liste des Dépenses",
        [
          { header: "Description", accessor: (d) => d.description },
          { header: "Montant", accessor: (d) => formatCurrency(d.montant) },
          { header: "Date", accessor: (d) => formatDate(d.date) },
          { header: "Projet", accessor: (d) => d.projet?.nom || "—" },
          { header: "Enregistré par", accessor: (d) => `${d.creePar?.prenom || ""} ${d.creePar?.nom || ""}`.trim() },
        ],
        depenses,
        "depenses_export"
      );
    } else {
      exportTableToPDF(
        "Liste des Recettes",
        [
          { header: "Description", accessor: (r) => r.description },
          { header: "Montant", accessor: (r) => formatCurrency(r.montant) },
          { header: "Date", accessor: (r) => formatDate(r.date) },
          { header: "Source", accessor: (r) => r.source || "—" },
          { header: "Enregistré par", accessor: (r) => `${r.creePar?.prenom || ""} ${r.creePar?.nom || ""}`.trim() },
        ],
        recettes,
        "recettes_export"
      );
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h2>Dépenses & Recettes</h2>
          <p>Enregistrement et suivi de toutes les opérations financières</p>
        </div>
        <div className="page-header-actions" style={{ display: "flex", gap: "12px" }}>
          <button className="btn btn-secondary" onClick={handleExportPDF}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
            Exporter PDF
          </button>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Ajouter {tab === "depenses" ? "une dépense" : "une recette"}
          </button>
        </div>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 20 }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>
        </svg>
        Il est recommandé de joindre un justificatif (facture, reçu ou virement) pour toute opération financière.
      </div>

      {/* Summary Cards */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card danger">
          <div className="stat-icon danger">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/></svg>
          </div>
          <div className="stat-label">Total Dépenses</div>
          <div className="stat-value" style={{ color: "var(--danger)" }}>{formatCurrency(totalDepenses)}</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>
          </div>
          <div className="stat-label">Total Recettes</div>
          <div className="stat-value" style={{ color: "var(--primary-light-blue)" }}>{formatCurrency(totalRecettes)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: "var(--success-bg)", color: "var(--success)" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <div className="stat-label">Solde Période</div>
          <div className="stat-value" style={{ color: totalRecettes - totalDepenses >= 0 ? "var(--success)" : "var(--danger)" }}>
            {formatCurrency(totalRecettes - totalDepenses)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab-btn${tab === "depenses" ? " active" : ""}`} onClick={() => setTab("depenses")}>
          📉 Dépenses ({depenses.length})
        </button>
        <button className={`tab-btn${tab === "recettes" ? " active" : ""}`} onClick={() => setTab("recettes")}>
          📈 Recettes ({recettes.length})
        </button>
      </div>

      {/* Filters */}
      <div className="filter-bar">
        <select className="form-control" value={filterPeriode} onChange={(e) => setFilterPeriode(e.target.value)}>
          <option value="">Toutes les périodes</option>
          <option value="mensuel">Ce mois</option>
          <option value="trimestriel">Ce trimestre</option>
          <option value="annuel">Cette année</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-card-header">
          <div className="table-card-title">
            {tab === "depenses" ? (
              <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/></svg>Liste des Dépenses</>
            ) : (
              <><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/></svg>Liste des Recettes</>
            )}
          </div>
        </div>
        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Montant</th>
                <th>Date</th>
                {tab === "depenses" ? <th>Projet</th> : <th>Source</th>}
                <th>Enregistré par</th>
                <th>Justificatif</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(tab === "depenses" ? depenses : recettes).length === 0 ? (
                <tr><td colSpan={7}><div className="table-empty"><p>Aucun enregistrement trouvé</p></div></td></tr>
              ) : tab === "depenses" ? depenses.map((d) => (
                <tr key={d.id}>
                  <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.description}</td>
                  <td><span className="amount-negative">{formatCurrency(d.montant)}</span></td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(d.date)}</td>
                  <td style={{ fontSize: 13 }}>{d.projet?.nom || <span style={{ color: "var(--text-muted)" }}>—</span>}</td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{d.creePar?.prenom} {d.creePar?.nom}</td>
                  <td>
                    {d.justificatif ? (
                      <a href={d.justificatif} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                        </svg>
                        Voir
                      </a>
                    ) : (
                      <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Aucun</span>
                    )}
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm({ id: d.id, type: "depense" })}>✕</button>
                  </td>
                </tr>
              )) : recettes.map((r: any) => (
                <tr key={r.id}>
                  <td style={{ maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.description}</td>
                  <td><span className="amount-positive">{formatCurrency(r.montant)}</span></td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(r.date)}</td>
                  <td style={{ fontSize: 13 }}>{r.source || <span style={{ color: "var(--text-muted)" }}>—</span>}</td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{r.creePar?.prenom} {r.creePar?.nom}</td>
                  <td>
                    {r.justificatif ? (
                      <a href={r.justificatif} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                        </svg>
                        Voir
                      </a>
                    ) : (
                      <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Aucun</span>
                    )}
                  </td>
                  <td>
                    <button className="btn btn-danger btn-sm" onClick={() => setDeleteConfirm({ id: r.id, type: "recette" })}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{tab === "depenses" ? "Ajouter une dépense" : "Ajouter une recette"}</h3>
                <p>Les justificatifs sont recommandés mais optionnels</p>
              </div>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div className="alert alert-error">{formError}</div>}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Montant (TND) <span className="required">*</span></label>
                    <input type="number" step="0.001" className="form-control" placeholder="0.000" value={form.montant}
                      onChange={(e) => setForm({ ...form, montant: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date <span className="required">*</span></label>
                    <input type="date" className="form-control" value={form.date}
                      onChange={(e) => setForm({ ...form, date: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description <span className="required">*</span></label>
                  <input type="text" className="form-control" placeholder="Description de l'opération..." value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} required />
                </div>
                {tab === "depenses" && (
                  <div className="form-group">
                    <label className="form-label">Projet associé</label>
                    <select className="form-control" value={form.projetId} onChange={(e) => setForm({ ...form, projetId: e.target.value })}>
                      <option value="">Aucun projet</option>
                      <option value="AUTRE">Autre</option>
                      {projets.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
                    </select>
                  </div>
                )}
                {tab === "recettes" && (
                  <div className="form-group">
                    <label className="form-label">Source</label>
                    <input type="text" className="form-control" placeholder="Origine de la recette..." value={form.source}
                      onChange={(e) => setForm({ ...form, source: e.target.value })} />
                  </div>
                )}
                <FileUpload
                  onUpload={(url) => setForm({ ...form, justificatif: url })}
                  label="Justificatif (facture / reçu / virement)"
                  required={false}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div><h3>Confirmer la suppression</h3><p>Cette action est irréversible.</p></div>
              <button className="modal-close" onClick={() => setDeleteConfirm(null)}>✕</button>
            </div>
            <div className="modal-footer" style={{ paddingTop: 20 }}>
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>Annuler</button>
              <button className="btn btn-danger" onClick={handleDelete}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
