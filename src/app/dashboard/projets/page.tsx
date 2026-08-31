"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { formatCurrency, formatDate, isAdmin } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";
import FileUpload from "@/components/FileUpload";
import type { RapportProjet, Projet } from "@/types";
import { exportTableToPDF } from "@/lib/exportPdf";

export default function ProjetsPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "MEMBRE";

  const [rapports, setRapports] = useState<RapportProjet[]>([]);
  const [projets, setProjets] = useState<Projet[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showDetail, setShowDetail] = useState<RapportProjet | null>(null);
  const [showCreateProjet, setShowCreateProjet] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [projetForm, setProjetForm] = useState({ nom: "", description: "", directeurId: "", dateDebut: new Date().toISOString().split("T")[0] });
  const [projetSubmitting, setProjetSubmitting] = useState(false);
  const [showValidateModal, setShowValidateModal] = useState<{ id: string; action: "APPROUVE" | "REJETE" } | null>(null);
  const [comment, setComment] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [form, setForm] = useState({
    projetId: "", totalRevenus: "", totalDepenses: "", details: "", piecesJointes: "",
  });
  const [detailItems, setDetailItems] = useState<{ type: "revenu" | "depense"; description: string; montant: string }[]>([
    { type: "revenu", description: "", montant: "" },
  ]);

  useEffect(() => {
    fetchRapports();
    fetchProjets();
    if (isAdmin(role)) fetchUsers();
  }, [role]);

  const fetchRapports = async () => {
    setLoading(true);
    const res = await fetch("/api/rapports-projets");
    const data = await res.json();
    setRapports(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const fetchProjets = async () => {
    const res = await fetch("/api/projets");
    const data = await res.json();
    setProjets(Array.isArray(data) ? data : []);
  };

  const fetchUsers = async () => {
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers(Array.isArray(data) ? data : []);
  };

  const handleCreateProjet = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!projetForm.nom || !projetForm.directeurId) {
      setFormError("Le nom et le directeur sont obligatoires.");
      return;
    }
    setProjetSubmitting(true);
    const res = await fetch("/api/projets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projetForm),
    });
    if (res.ok) {
      setShowCreateProjet(false);
      setProjetForm({ nom: "", description: "", directeurId: "", dateDebut: new Date().toISOString().split("T")[0] });
      fetchProjets();
    } else {
      const data = await res.json();
      setFormError(data.error || "Erreur lors de la création du projet.");
    }
    setProjetSubmitting(false);
  };

  const addDetailItem = (type: "revenu" | "depense") => {
    setDetailItems([...detailItems, { type, description: "", montant: "" }]);
  };

  const updateItem = (i: number, field: string, value: string) => {
    setDetailItems(detailItems.map((item, idx) => idx === i ? { ...item, [field]: value } : item));
  };

  const removeItem = (i: number) => {
    setDetailItems(detailItems.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.projetId) { setFormError("Sélectionnez un projet."); return; }
    if (detailItems.some(d => !d.description || !d.montant)) {
      setFormError("Remplissez tous les champs des détails.");
      return;
    }

    const revenus = detailItems.filter(d => d.type === "revenu");
    const depenses = detailItems.filter(d => d.type === "depense");
    const totalRevenus = revenus.reduce((s, d) => s + parseFloat(d.montant || "0"), 0);
    const totalDepenses = depenses.reduce((s, d) => s + parseFloat(d.montant || "0"), 0);

    setSubmitting(true);
    const res = await fetch("/api/rapports-projets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projetId: form.projetId,
        totalRevenus,
        totalDepenses,
        details: JSON.stringify({ revenus, depenses }),
        piecesJointes: form.piecesJointes || null,
      }),
    });

    if (res.ok) {
      setShowModal(false);
      setDetailItems([{ type: "revenu", description: "", montant: "" }]);
      setForm({ projetId: "", totalRevenus: "", totalDepenses: "", details: "", piecesJointes: "" });
      fetchRapports();
    } else {
      const data = await res.json();
      setFormError(data.error || "Erreur lors de la soumission.");
    }
    setSubmitting(false);
  };

  const handleAction = async () => {
    if (!showValidateModal) return;
    setActionLoading(showValidateModal.id);
    await fetch("/api/rapports-projets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: showValidateModal.id, statut: showValidateModal.action, commentaire: comment }),
    });
    setShowValidateModal(null);
    setComment("");
    fetchRapports();
    setActionLoading(null);
  };

  const parseDetails = (details: string) => {
    try { return JSON.parse(details); } catch { return null; }
  };

  const soumis = rapports.filter(r => r.statut === "SOUMIS").length;
  const approuve = rapports.filter(r => r.statut === "APPROUVE").length;

  const handleExportPDF = () => {
    exportTableToPDF(
      "Rapports Financiers des Projets",
      [
        { header: "Projet", accessor: (r) => r.projet?.nom || "—" },
        { header: "Soumis par", accessor: (r) => `${r.soumisPar?.prenom || ""} ${r.soumisPar?.nom || ""}`.trim() },
        { header: "Date", accessor: (r) => formatDate(r.createdAt) },
        { header: "Revenus", accessor: (r) => formatCurrency(r.totalRevenus) },
        { header: "Dépenses", accessor: (r) => formatCurrency(r.totalDepenses) },
        { header: "Solde", accessor: (r) => formatCurrency(r.totalRevenus - r.totalDepenses) },
        { header: "Statut", accessor: (r) => r.statut },
      ],
      rapports,
      "rapports_projets_export"
    );
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h2>Rapports Financiers des Projets</h2>
          <p>
            {role === "DIRECTEUR_PROJET"
              ? "Soumettez les rapports financiers de vos projets"
              : "Validez les rapports financiers soumis par les directeurs de projet"}
          </p>
        </div>
        <div className="page-header-actions" style={{ display: "flex", gap: "12px" }}>
          <button className="btn btn-secondary" onClick={handleExportPDF}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
            Exporter PDF
          </button>
          {isAdmin(role) && (
            <button className="btn btn-primary" onClick={() => setShowCreateProjet(true)} style={{ background: "var(--accent-teal)" }}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
              Créer un projet
            </button>
          )}
          {(role === "DIRECTEUR_PROJET" || isAdmin(role)) && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Soumettre un rapport
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        <div className="stat-card warning">
          <div className="stat-icon warning">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div className="stat-label">En attente</div>
          <div className="stat-value" style={{ color: "var(--warning)" }}>{soumis}</div>
          <div className="stat-meta">Rapports à valider</div>
        </div>
        <div className="stat-card" style={{ borderColor: "rgba(34,197,94,0.2)" }}>
          <div className="stat-icon success">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <div className="stat-label">Approuvés</div>
          <div className="stat-value" style={{ color: "var(--success)" }}>{approuve}</div>
          <div className="stat-meta">Intégrés au rapport global</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/></svg>
          </div>
          <div className="stat-label">Total Rapports</div>
          <div className="stat-value">{rapports.length}</div>
        </div>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-card-header">
          <div className="table-card-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
            Liste des Rapports
          </div>
        </div>
        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Projet</th>
                <th>Soumis par</th>
                <th>Date</th>
                <th>Revenus</th>
                <th>Dépenses</th>
                <th>Solde</th>
                <th>Statut</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rapports.length === 0 ? (
                <tr><td colSpan={8}><div className="table-empty"><p>Aucun rapport soumis</p></div></td></tr>
              ) : rapports.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 600 }}>{r.projet?.nom}</td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{r.soumisPar?.prenom} {r.soumisPar?.nom}</td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{formatDate(r.createdAt)}</td>
                  <td><span className="amount-positive">{formatCurrency(r.totalRevenus)}</span></td>
                  <td><span className="amount-negative">{formatCurrency(r.totalDepenses)}</span></td>
                  <td>
                    <span style={{ color: r.totalRevenus - r.totalDepenses >= 0 ? "var(--success)" : "var(--danger)", fontWeight: 700 }}>
                      {formatCurrency(r.totalRevenus - r.totalDepenses)}
                    </span>
                  </td>
                  <td><StatusBadge statut={r.statut} /></td>
                  <td>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button className="btn btn-secondary btn-sm" onClick={() => setShowDetail(r)}>Détails</button>
                      {r.statut === "SOUMIS" && (isAdmin(role) || role === "TRESORIER") && (
                        <>
                          <button className="btn btn-success btn-sm" disabled={actionLoading === r.id}
                            onClick={() => { setShowValidateModal({ id: r.id, action: "APPROUVE" }); setComment(""); }}>
                            ✓
                          </button>
                          <button className="btn btn-danger btn-sm" disabled={actionLoading === r.id}
                            onClick={() => { setShowValidateModal({ id: r.id, action: "REJETE" }); setComment(""); }}>
                            ✗
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Submit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div><h3>Soumettre un rapport de projet</h3><p>Détaillez toutes les opérations financières</p></div>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div className="alert alert-error">{formError}</div>}
                <div className="form-group">
                  <label className="form-label">Projet <span className="required">*</span></label>
                  <select className="form-control" value={form.projetId} onChange={(e) => setForm({ ...form, projetId: e.target.value })} required>
                    <option value="">Sélectionner un projet</option>
                    {projets.map((p) => <option key={p.id} value={p.id}>{p.nom}</option>)}
                  </select>
                </div>

                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <label className="form-label" style={{ margin: 0 }}>Détail des opérations <span className="required">*</span></label>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button type="button" className="btn btn-success btn-sm" onClick={() => addDetailItem("revenu")}>+ Revenu</button>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => addDetailItem("depense")}>+ Dépense</button>
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {detailItems.map((item, i) => (
                      <div key={i} style={{ display: "grid", gridTemplateColumns: "120px 1fr 120px 36px", gap: 8, alignItems: "center" }}>
                        <select className="form-control" value={item.type} onChange={(e) => updateItem(i, "type", e.target.value)}>
                          <option value="revenu">Revenu</option>
                          <option value="depense">Dépense</option>
                        </select>
                        <input type="text" className="form-control" placeholder="Description" value={item.description}
                          onChange={(e) => updateItem(i, "description", e.target.value)} required />
                        <input type="number" step="0.001" className="form-control" placeholder="Montant" value={item.montant}
                          onChange={(e) => updateItem(i, "montant", e.target.value)} required />
                        <button type="button" className="btn btn-danger btn-sm btn-icon" onClick={() => removeItem(i)}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ padding: "12px 16px", background: "var(--bg-input)", borderRadius: "var(--radius-md)", marginBottom: 16 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, textAlign: "center" }}>
                    <div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Total Revenus</div>
                      <div style={{ color: "var(--success)", fontWeight: 800 }}>
                        {formatCurrency(detailItems.filter(d => d.type === "revenu").reduce((s, d) => s + parseFloat(d.montant || "0"), 0))}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Total Dépenses</div>
                      <div style={{ color: "var(--danger)", fontWeight: 800 }}>
                        {formatCurrency(detailItems.filter(d => d.type === "depense").reduce((s, d) => s + parseFloat(d.montant || "0"), 0))}
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Solde</div>
                      <div style={{ fontWeight: 800 }}>
                        {formatCurrency(
                          detailItems.filter(d => d.type === "revenu").reduce((s, d) => s + parseFloat(d.montant || "0"), 0) -
                          detailItems.filter(d => d.type === "depense").reduce((s, d) => s + parseFloat(d.montant || "0"), 0)
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <FileUpload
                  onUpload={(url) => setForm({ ...form, piecesJointes: url })}
                  label="Pièces justificatives"
                  required={false}
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Soumission..." : "Soumettre le rapport"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Projet Modal */}
      {showCreateProjet && (
        <div className="modal-overlay" onClick={() => setShowCreateProjet(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div><h3>Créer un nouveau projet</h3><p>Assignez un directeur à ce projet</p></div>
              <button className="modal-close" onClick={() => setShowCreateProjet(false)}>✕</button>
            </div>
            <form onSubmit={handleCreateProjet}>
              <div className="modal-body">
                {formError && <div className="alert alert-error">{formError}</div>}
                <div className="form-group">
                  <label className="form-label">Nom du projet <span className="required">*</span></label>
                  <input type="text" className="form-control" value={projetForm.nom} onChange={(e) => setProjetForm({ ...projetForm, nom: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={3} value={projetForm.description} onChange={(e) => setProjetForm({ ...projetForm, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Directeur de projet <span className="required">*</span></label>
                  <select className="form-control" value={projetForm.directeurId} onChange={(e) => setProjetForm({ ...projetForm, directeurId: e.target.value })} required>
                    <option value="">Sélectionner un utilisateur</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.prenom} {u.nom} ({u.email})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Date de début <span className="required">*</span></label>
                  <input type="date" className="form-control" value={projetForm.dateDebut} onChange={(e) => setProjetForm({ ...projetForm, dateDebut: e.target.value })} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreateProjet(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={projetSubmitting}>
                  {projetSubmitting ? "Création..." : "Créer le projet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Rapport : {showDetail.projet?.nom}</h3>
                <p>Soumis par {showDetail.soumisPar?.prenom} {showDetail.soumisPar?.nom} · {formatDate(showDetail.createdAt)}</p>
              </div>
              <button className="modal-close" onClick={() => setShowDetail(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="report-totals" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
                <div className="report-total-card">
                  <div className="label">Total Revenus</div>
                  <div className="value" style={{ color: "var(--success)" }}>{formatCurrency(showDetail.totalRevenus)}</div>
                </div>
                <div className="report-total-card">
                  <div className="label">Total Dépenses</div>
                  <div className="value" style={{ color: "var(--danger)" }}>{formatCurrency(showDetail.totalDepenses)}</div>
                </div>
                <div className="report-total-card">
                  <div className="label">Solde</div>
                  <div className="value" style={{ color: showDetail.totalRevenus - showDetail.totalDepenses >= 0 ? "var(--success)" : "var(--danger)" }}>
                    {formatCurrency(showDetail.totalRevenus - showDetail.totalDepenses)}
                  </div>
                </div>
              </div>

              {(() => {
                const d = parseDetails(showDetail.details);
                if (!d) return null;
                return (
                  <div>
                    {d.revenus?.length > 0 && (
                      <div style={{ marginBottom: 16 }}>
                        <div style={{ fontWeight: 700, color: "var(--success)", marginBottom: 8 }}>📈 Revenus</div>
                        {d.revenus.map((r: any, i: number) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
                            <span>{r.description}</span>
                            <span style={{ color: "var(--success)", fontWeight: 600 }}>{formatCurrency(parseFloat(r.montant || 0))}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {d.depenses?.length > 0 && (
                      <div>
                        <div style={{ fontWeight: 700, color: "var(--danger)", marginBottom: 8 }}>📉 Dépenses</div>
                        {d.depenses.map((dep: any, i: number) => (
                          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
                            <span>{dep.description}</span>
                            <span style={{ color: "var(--danger)", fontWeight: 600 }}>{formatCurrency(parseFloat(dep.montant || 0))}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}

              {showDetail.commentaire && (
                <div className="alert alert-warning" style={{ marginTop: 16 }}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                  <strong>Commentaire :</strong> {showDetail.commentaire}
                </div>
              )}

              <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 12 }}>
                <StatusBadge statut={showDetail.statut} />
                {showDetail.piecesJointes && (
                  <a href={showDetail.piecesJointes} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                    📎 Pièces jointes
                  </a>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowDetail(null)}>Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* Validate/Reject Modal */}
      {showValidateModal && (
        <div className="modal-overlay" onClick={() => setShowValidateModal(null)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{showValidateModal.action === "APPROUVE" ? "Approuver" : "Rejeter"} le rapport</h3>
                <p>{showValidateModal.action === "APPROUVE" ? "Ce rapport sera intégré au rapport global." : "Précisez la raison du rejet."}</p>
              </div>
              <button className="modal-close" onClick={() => setShowValidateModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Commentaire</label>
                <textarea className="form-control" rows={3} placeholder="Commentaire optionnel..."
                  value={comment} onChange={(e) => setComment(e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowValidateModal(null)}>Annuler</button>
              <button
                className={`btn ${showValidateModal.action === "APPROUVE" ? "btn-success" : "btn-danger"}`}
                onClick={handleAction}
              >
                {showValidateModal.action === "APPROUVE" ? "✓ Approuver" : "✗ Rejeter"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
