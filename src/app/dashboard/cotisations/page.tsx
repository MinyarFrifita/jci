"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { formatCurrency, formatDate, isAdmin } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";
import FileUpload from "@/components/FileUpload";
import { exportTableToPDF } from "@/lib/exportPdf";
import type { Cotisation } from "@/types";

export default function CotisationsPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "MEMBRE";

  const [cotisations, setCotisations] = useState<Cotisation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState<string | null>(null);
  const [rejectComment, setRejectComment] = useState("");
  const [filterStatut, setFilterStatut] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [form, setForm] = useState({ montant: "", datePaiement: "", preuvePaiement: "", membreId: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [users, setUsers] = useState<any[]>([]);

  const isMembre = role.startsWith("MEMBRE");

  useEffect(() => { 
    fetchCotisations(); 
    if (isAdmin(role) || role === "TRESORIER") fetchUsers();
  }, [filterStatut, role]);

  const fetchUsers = async () => {
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers(Array.isArray(data) ? data : []);
  };

  const fetchCotisations = async () => {
    setLoading(true);
    const q = filterStatut ? `?statut=${filterStatut}` : "";
    const res = await fetch(`/api/cotisations${q}`);
    const data = await res.json();
    setCotisations(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!form.preuvePaiement) { setFormError("La preuve de paiement est obligatoire."); return; }
    if (!form.montant || parseFloat(form.montant) <= 0) { setFormError("Veuillez entrer un montant valide."); return; }
    setSubmitting(true);
    const res = await fetch("/api/cotisations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ montant: parseFloat(form.montant), preuvePaiement: form.preuvePaiement, datePaiement: form.datePaiement, membreId: form.membreId }),
    });
    if (res.ok) {
      setShowForm(false);
      setForm({ montant: "", datePaiement: "", preuvePaiement: "", membreId: "" });
      fetchCotisations();
    } else {
      const data = await res.json();
      setFormError(data.error || "Erreur lors de la soumission.");
    }
    setSubmitting(false);
  };

  const handleValidate = async (id: string, statut: "VALIDE" | "REJETE", commentaire?: string) => {
    setActionLoading(id);
    await fetch("/api/cotisations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, statut, commentaire }),
    });
    setShowRejectModal(null);
    setRejectComment("");
    fetchCotisations();
    setActionLoading(null);
  };

  const totalValide = cotisations.filter(c => c.statut === "VALIDE").reduce((s, c) => s + c.montant, 0);
  const enAttente = cotisations.filter(c => c.statut === "EN_ATTENTE").length;

  const handleExportPDF = () => {
    exportTableToPDF(
      "Liste des Cotisations",
      [
        { header: "Membre", accessor: (c) => !isMembre ? `${c.membre?.prenom} ${c.membre?.nom}` : "Moi" },
        { header: "Montant", accessor: (c) => formatCurrency(c.montant) },
        { header: "Date", accessor: (c) => formatDate(c.datePaiement) },
        { header: "Statut", accessor: (c) => c.statut },
        { header: "Commentaire", accessor: (c) => c.commentaire || "—" },
      ],
      cotisations,
      "cotisations_export"
    );
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h2>Gestion des Cotisations</h2>
          <p>{isMembre ? "Soumettez et suivez vos cotisations" : "Validez les paiements des membres"}</p>
        </div>
        <div className="page-header-actions" style={{ display: "flex", gap: "12px" }}>
          <button className="btn btn-secondary" onClick={handleExportPDF}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 18, height: 18 }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="12" y1="18" x2="12" y2="12"></line><line x1="9" y1="15" x2="15" y2="15"></line></svg>
            Exporter PDF
          </button>
          {(isMembre || isAdmin(role)) && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
              Soumettre une cotisation
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      {!isMembre && (
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card blue">
            <div className="stat-icon blue">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
            </div>
            <div className="stat-label">Total Collecté</div>
            <div className="stat-value" style={{ color: "var(--primary-light-blue)" }}>{formatCurrency(totalValide)}</div>
            <div className="stat-meta">Cotisations validées</div>
          </div>
          <div className="stat-card warning">
            <div className="stat-icon warning">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            </div>
            <div className="stat-label">En Attente</div>
            <div className="stat-value" style={{ color: "var(--warning)" }}>{enAttente}</div>
            <div className="stat-meta">À valider</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon teal">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
            </div>
            <div className="stat-label">Total Membres</div>
            <div className="stat-value">{new Set(cotisations.map(c => c.membreId)).size}</div>
            <div className="stat-meta">Membres ayant cotisé</div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="filter-bar">
        <select className="form-control" value={filterStatut} onChange={(e) => setFilterStatut(e.target.value)}>
          <option value="">Tous les statuts</option>
          <option value="EN_ATTENTE">En attente</option>
          <option value="VALIDE">Validé</option>
          <option value="REJETE">Rejeté</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-card-header">
          <div className="table-card-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></svg>
            Liste des Cotisations
            <span className="badge badge-info" style={{ marginLeft: 8 }}>{cotisations.length}</span>
          </div>
        </div>
        {loading ? (
          <div className="loading-center"><div className="spinner" /></div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                {!isMembre && <th>Membre</th>}
                <th>Montant</th>
                <th>Date Paiement</th>
                <th>Statut</th>
                <th>Commentaire</th>
                <th>Preuve</th>
                {!isMembre && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {cotisations.length === 0 ? (
                <tr>
                  <td colSpan={!isMembre ? 7 : 5}>
                    <div className="table-empty">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="2" y="5" width="20" height="14" rx="2"/></svg>
                      <p>Aucune cotisation trouvée</p>
                    </div>
                  </td>
                </tr>
              ) : cotisations.map((c) => (
                <tr key={c.id}>
                  {!isMembre && (
                    <td>
                      <div style={{ fontWeight: 600 }}>{c.membre?.prenom} {c.membre?.nom}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{c.membre?.email}</div>
                    </td>
                  )}
                  <td><span className="amount-positive">{formatCurrency(c.montant)}</span></td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(c.datePaiement)}</td>
                  <td><StatusBadge statut={c.statut} /></td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {c.commentaire || "—"}
                  </td>
                  <td>
                    {c.preuvePaiement && (
                      <a href={c.preuvePaiement} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ width: 14, height: 14 }}>
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
                        </svg>
                        Voir
                      </a>
                    )}
                  </td>
                  {!isMembre && (
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {c.statut !== "VALIDE" && (
                          <button className="btn btn-success btn-sm" disabled={actionLoading === c.id} onClick={() => handleValidate(c.id, "VALIDE")}>✓ Valider</button>
                        )}
                        {c.statut !== "REJETE" && (
                          <button className="btn btn-danger btn-sm" disabled={actionLoading === c.id} onClick={() => { setShowRejectModal(c.id); setRejectComment(""); }}>✗ Rejeter</button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Submit Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Soumettre une cotisation</h3>
                <p>Remplissez les informations et joignez votre preuve de paiement</p>
              </div>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{formError}</div>}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Montant (TND) <span className="required">*</span></label>
                    <input type="number" step="0.001" className="form-control" placeholder="50.000" value={form.montant}
                      onChange={(e) => setForm({ ...form, montant: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Date de paiement</label>
                    <input type="date" className="form-control" value={form.datePaiement}
                      onChange={(e) => setForm({ ...form, datePaiement: e.target.value })} />
                  </div>
                </div>
                {!isMembre && (
                  <div className="form-group">
                    <label className="form-label">Membre <span className="required">*</span></label>
                    <select className="form-control" value={form.membreId} onChange={(e) => setForm({ ...form, membreId: e.target.value })} required>
                      <option value="">Sélectionner un membre</option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>{u.prenom} {u.nom} ({u.email})</option>
                      ))}
                    </select>
                  </div>
                )}
                <FileUpload
                  onUpload={(url) => setForm({ ...form, preuvePaiement: url })}
                  label="Preuve de paiement"
                  required
                />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Envoi..." : "Soumettre"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="modal-overlay" onClick={() => setShowRejectModal(null)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>Rejeter la cotisation</h3>
                <p>Veuillez indiquer la raison du rejet</p>
              </div>
              <button className="modal-close" onClick={() => setShowRejectModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label className="form-label">Commentaire</label>
                <textarea className="form-control" rows={3} placeholder="Raison du rejet..."
                  value={rejectComment} onChange={(e) => setRejectComment(e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setShowRejectModal(null)}>Annuler</button>
              <button className="btn btn-danger" onClick={() => handleValidate(showRejectModal!, "REJETE", rejectComment)}>
                Confirmer le rejet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
