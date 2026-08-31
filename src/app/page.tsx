"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      rememberMe: rememberMe ? "true" : "false",
      redirect: false,
    });

    if (result?.error) {
      setError("Email ou mot de passe incorrect.");
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card animate-fade-in-up">
        <div className="auth-logo">
          <div style={{
            width: 80, height: 80,
            background: "linear-gradient(135deg, #0072CE, #00A3E0)",
            borderRadius: 16,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 28, fontWeight: 900, color: "white",
            letterSpacing: -1, boxShadow: "0 8px 24px rgba(0,114,206,0.4)"
          }}>
            JCI
          </div>
          <div style={{ textAlign: "center" }}>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: "var(--text-primary)" }}>
              JCI Ben Guerdane
            </h1>
            <p style={{ fontSize: 13, color: "var(--accent-teal)", fontWeight: 600, marginTop: 2 }}>
              Plateforme de Gestion Financière
            </p>
          </div>
        </div>

        <h2 className="auth-title">Connexion</h2>
        <p className="auth-subtitle">Accédez à votre espace financier sécurisé</p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Adresse email</label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="vous@jci-benguerdane.tn"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", marginBottom: 16, gap: 8 }}>
            <input 
              type="checkbox" 
              id="rememberMe" 
              checked={rememberMe} 
              onChange={(e) => setRememberMe(e.target.checked)} 
              style={{ width: 16, height: 16, accentColor: "var(--primary-blue)", cursor: "pointer" }}
            />
            <label htmlFor="rememberMe" style={{ fontSize: 13, color: "var(--text-secondary)", cursor: "pointer" }}>
              Se souvenir de moi
            </label>
          </div>

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", justifyContent: "center", padding: "12px", fontSize: 15, marginTop: 8 }}
          >
            {loading ? (
              <><div className="spinner" style={{ width: 18, height: 18, borderWidth: 2 }} /> Connexion...</>
            ) : (
              "Se connecter"
            )}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "var(--text-secondary)" }}>
          Pas encore de compte ?{" "}
          <Link href="/register" className="link">Créer un compte</Link>
        </div>


      </div>
    </div>
  );
}
