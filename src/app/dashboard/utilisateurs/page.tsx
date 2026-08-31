"use client";
import { useEffect, useState } from "react";
import { getRoleLabel, formatDate, SUPER_ADMIN_EMAIL } from "@/lib/utils";
import type { User } from "@/types";

const ROLES = ["SUPER_ADMIN", "ADMIN", "TRESORIER", "DIRECTEUR_PROJET", "MEMBRE_TITULAIRE", "MEMBRE_OBSERVATIF"];

export default function UtilisateursPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [newRole, setNewRole] = useState("");
  const [search, setSearch] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ nom: "", prenom: "", email: "", password: "", role: "MEMBRE_OBSERVATIF" });
  const [addError, setAddError] = useState("");
  const [addLoading, setAddLoading] = useState(false);

  useEffect(() => { fetchUsers(); }, []);

  const fetchUsers = async () => {
    setLoading(true);
    const res = await fetch("/api/users");
    const data = await res.json();
    setUsers(Array.isArray(data) ? data : []);
    setLoading(false);
  };

  const handleUpdate = async (id: string, updates: Partial<User>) => {
    setActionLoading(id);
    await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    setEditUser(null);
    fetchUsers();
    setActionLoading(null);
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError("");
    setAddLoading(true);
    const res = await fetch("/api/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(addForm),
    });
    if (res.ok) {
      // Update role if not MEMBRE
      const user = await res.json();
      if (addForm.role !== "MEMBRE_OBSERVATIF") {
        await fetch("/api/users", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: user.id, role: addForm.role }),
        });
      }
      setShowAddModal(false);
      setAddForm({ nom: "", prenom: "", email: "", password: "", role: "MEMBRE_OBSERVATIF" });
      fetchUsers();
    } else {
      const data = await res.json();
      setAddError(data.error || "Erreur lors de la création.");
    }
    setAddLoading(false);
  };

  const filtered = users.filter((u) =>
    `${u.nom} ${u.prenom} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase())
  );

  const roleCount = (role: string) => users.filter((u) => u.role === role).length;

  return (
    <div>
      <div className="page-header">
        <div className="page-header-text">
          <h2>Gestion des Utilisateurs</h2>
          <p>Gérez les comptes, rôles et accès des membres de JCI Ben Guerdane</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Ajouter un utilisateur
        </button>
      </div>

      {/* Stats by role */}
      <div className="stats-grid" style={{ marginBottom: 24 }}>
        {ROLES.map((role) => (
          <div key={role} className="stat-card">
            <div className="stat-label">{getRoleLabel(role)}</div>
            <div className="stat-value" style={{ color: role === "SUPER_ADMIN" ? "var(--accent-red, #e74c3c)" : role === "ADMIN" ? "var(--accent-gold)" : role === "TRESORIER" ? "var(--primary-light-blue)" : role === "DIRECTEUR_PROJET" ? "var(--accent-teal)" : "var(--text-primary)" }}>
              {roleCount(role)}
            </div>
            <div className="stat-meta">utilisateur{roleCount(role) !== 1 ? "s" : ""}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div className="filter-bar">
        <div className="search-input-wrapper" style={{ flex: 1, maxWidth: 400 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            className="form-control"
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-card-header">
          <div className="table-card-title">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
            Utilisateurs
            <span className="badge badge-info" style={{ marginLeft: 8 }}>{filtered.length}</span>
          </div>
        </div>
        {loading ? <div className="loading-center"><div className="spinner" /></div> : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Utilisateur</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Statut</th>
                <th>Date création</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6}><div className="table-empty"><p>Aucun utilisateur trouvé</p></div></td></tr>
              ) : filtered.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{
                        width: 34, height: 34, borderRadius: "50%",
                        background: "linear-gradient(135deg, var(--primary-blue), var(--accent-teal))",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 12, fontWeight: 700, color: "white", flexShrink: 0,
                      }}>
                        {u.prenom?.[0]}{u.nom?.[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{u.prenom} {u.nom}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{u.email}</td>
                  <td>
                    {editUser?.id === u.id ? (
                      <select className="form-control" value={newRole} onChange={(e) => setNewRole(e.target.value)} style={{ width: "auto", padding: "4px 8px", fontSize: 12 }}>
                        {ROLES.map((r) => <option key={r} value={r}>{getRoleLabel(r)}</option>)}
                      </select>
                    ) : (
                      <span className={`badge ${u.role === "SUPER_ADMIN" ? "badge-danger" : u.role === "ADMIN" ? "badge-warning" : u.role === "TRESORIER" ? "badge-info" : u.role === "DIRECTEUR_PROJET" ? "badge-teal" : "badge-teal"}`}>
                        {getRoleLabel(u.role)}
                      </span>
                    )}
                  </td>
                  <td>
                    <span className={`badge ${u.actif ? "badge-success" : "badge-danger"}`}>
                      {u.actif ? "Actif" : "Désactivé"}
                    </span>
                  </td>
                  <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(u.createdAt)}</td>
                  <td>
                    {u.email === SUPER_ADMIN_EMAIL ? (
                      <span className="badge badge-warning" style={{ fontSize: 11 }}>Inaltérable</span>
                    ) : editUser?.id === u.id ? (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-success btn-sm" disabled={actionLoading === u.id}
                          onClick={() => handleUpdate(u.id, { role: newRole as User["role"] })}>
                          ✓ Sauvegarder
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setEditUser(null)}>Annuler</button>
                      </div>
                    ) : (
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-secondary btn-sm"
                          onClick={() => { setEditUser(u); setNewRole(u.role); }}>
                          ✏️ Rôle
                        </button>
                        <button
                          className={`btn btn-sm ${u.actif ? "btn-danger" : "btn-success"}`}
                          disabled={actionLoading === u.id}
                          onClick={() => handleUpdate(u.id, { actif: !u.actif })}
                        >
                          {u.actif ? "Désactiver" : "Activer"}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div><h3>Ajouter un utilisateur</h3><p>Créer un nouveau compte utilisateur</p></div>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            <form onSubmit={handleAddUser}>
              <div className="modal-body">
                {addError && <div className="alert alert-error">{addError}</div>}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Prénom <span className="required">*</span></label>
                    <input type="text" className="form-control" value={addForm.prenom} onChange={(e) => setAddForm({ ...addForm, prenom: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nom <span className="required">*</span></label>
                    <input type="text" className="form-control" value={addForm.nom} onChange={(e) => setAddForm({ ...addForm, nom: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email <span className="required">*</span></label>
                  <input type="email" className="form-control" value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Mot de passe <span className="required">*</span></label>
                    <input type="password" className="form-control" value={addForm.password} onChange={(e) => setAddForm({ ...addForm, password: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Rôle</label>
                    <select className="form-control" value={addForm.role} onChange={(e) => setAddForm({ ...addForm, role: e.target.value })}>
                      {ROLES.map((r) => <option key={r} value={r}>{getRoleLabel(r)}</option>)}
                    </select>
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>Annuler</button>
                <button type="submit" className="btn btn-primary" disabled={addLoading}>
                  {addLoading ? "Création..." : "Créer le compte"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
