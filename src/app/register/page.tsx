"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ nom: "", prenom: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (form.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/users/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom: form.nom, prenom: form.prenom, email: form.email, password: form.password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Erreur lors de la création du compte.");
      setLoading(false);
    } else {
      router.push("/?registered=1");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-fade-in-up">
        <div className="auth-logo">
          <div style={{
            width: 70, height: 70,
            background: "linear-gradient(135deg, #0072CE, #00A3E0)",
            borderRadius: 14,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 24, fontWeight: 900, color: "white", boxShadow: "0 8px 24px rgba(0,114,206,0.4)"
          }}>JCI</div>
        </div>
        <h2 className="auth-title">Créer un compte</h2>
        <p className="auth-subtitle">Rejoignez la plateforme financière JCI Ben Guerdane</p>

        {error && (
          <div className="alert alert-error">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Prénom <span className="required">*</span></label>
              <input name="prenom" type="text" className="form-control" placeholder="Prénom" value={form.prenom} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Nom <span className="required">*</span></label>
              <input name="nom" type="text" className="form-control" placeholder="Nom" value={form.nom} onChange={handleChange} required />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email <span className="required">*</span></label>
            <input name="email" type="email" className="form-control" placeholder="email@exemple.com" value={form.email} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe <span className="required">*</span></label>
            <input name="password" type="password" className="form-control" placeholder="Min. 6 caractères" value={form.password} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label className="form-label">Confirmer le mot de passe <span className="required">*</span></label>
            <input name="confirmPassword" type="password" className="form-control" placeholder="Répétez le mot de passe" value={form.confirmPassword} onChange={handleChange} required />
          </div>
          <button id="register-submit" type="submit" className="btn btn-primary" disabled={loading}
            style={{ width: "100%", justifyContent: "center", padding: "12px", fontSize: 15, marginTop: 8 }}>
            {loading ? <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Création...</> : "Créer mon compte"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "var(--text-secondary)" }}>
          Déjà un compte ? <Link href="/" className="link">Se connecter</Link>
        </div>
      </div>
    </div>
  );
}
