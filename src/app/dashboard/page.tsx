"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { formatCurrency, formatDate } from "@/lib/utils";
import StatusBadge from "@/components/StatusBadge";
import type { DashboardStats, MonthlyData } from "@/types";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function DashboardPage() {
  const { data: session } = useSession();
  const role = (session?.user as { role?: string })?.role || "MEMBRE";
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<MonthlyData[]>([]);
  const [recentCotisations, setRecentCotisations] = useState<any[]>([]);
  const [recentDepenses, setRecentDepenses] = useState<any[]>([]);
  const [periode, setPeriode] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAll();
  }, [periode]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const q = periode ? `?periode=${periode}` : "";
      const [statsRes, chartRes] = await Promise.all([
        fetch(`/api/dashboard${q}`).then((r) => r.json()),
        fetch(`/api/dashboard/chart`).then((r) => r.json()),
      ]);
      setStats(statsRes);
      setChartData(chartRes);

      if (!role.startsWith("MEMBRE")) {
        const [cotRes, depRes] = await Promise.all([
          fetch("/api/cotisations").then((r) => r.json()),
          fetch("/api/depenses").then((r) => r.json()),
        ]);
        setRecentCotisations(Array.isArray(cotRes) ? cotRes.slice(0, 5) : []);
        setRecentDepenses(Array.isArray(depRes) ? depRes.slice(0, 5) : []);
      }
    } finally {
      setLoading(false);
    }
  };

  const barChartData = {
    labels: chartData.map((d) => d.label),
    datasets: [
      {
        label: "Recettes",
        data: chartData.map((d) => d.recettes),
        backgroundColor: "rgba(0, 163, 224, 0.7)",
        borderColor: "#00A3E0",
        borderWidth: 2,
        borderRadius: 6,
      },
      {
        label: "Dépenses",
        data: chartData.map((d) => d.depenses),
        backgroundColor: "rgba(239, 68, 68, 0.6)",
        borderColor: "#EF4444",
        borderWidth: 2,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { labels: { color: "#8899AA", font: { size: 12 } } },
      tooltip: {
        backgroundColor: "#182030",
        borderColor: "rgba(255,255,255,0.08)",
        borderWidth: 1,
        titleColor: "#E8EDF5",
        bodyColor: "#8899AA",
      },
    },
    scales: {
      x: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#7A8EA8" } },
      y: { grid: { color: "rgba(255,255,255,0.04)" }, ticks: { color: "#7A8EA8" } },
    },
  };

  const doughnutData = {
    labels: ["Recettes", "Dépenses"],
    datasets: [{
      data: stats ? [stats.totalRecettes, stats.totalDepenses] : [0, 0],
      backgroundColor: ["rgba(0,163,224,0.75)", "rgba(239,68,68,0.75)"],
      borderColor: ["#00A3E0", "#EF4444"],
      borderWidth: 2,
    }],
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "65%",
    plugins: {
      legend: { position: "bottom" as const, labels: { color: "#8899AA", padding: 16, font: { size: 12 } } },
    },
  };

  if (loading) return (
    <div className="loading-center">
      <div className="spinner" />
    </div>
  );

  return (
    <div className="animate-fade-in">
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-text">
          <h2>Tableau de bord</h2>
          <p>Vue d'ensemble des finances de JCI Ben Guerdane</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <select className="form-control" value={periode} onChange={(e) => setPeriode(e.target.value)} style={{ width: "auto" }}>
            <option value="">Toutes les périodes</option>
            <option value="mensuel">Ce mois</option>
            <option value="trimestriel">Ce trimestre</option>
            <option value="annuel">Cette année</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card blue">
          <div className="stat-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
              <polyline points="17 6 23 6 23 12"/>
            </svg>
          </div>
          <div className="stat-label">Total Recettes</div>
          <div className="stat-value" style={{ color: "var(--primary-light-blue)" }}>
            {formatCurrency(stats?.totalRecettes || 0)}
          </div>
          <div className="stat-meta">Recettes + cotisations validées</div>
        </div>

        <div className="stat-card danger">
          <div className="stat-icon danger">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/>
              <polyline points="17 18 23 18 23 12"/>
            </svg>
          </div>
          <div className="stat-label">Total Dépenses</div>
          <div className="stat-value" style={{ color: "var(--danger)" }}>
            {formatCurrency(stats?.totalDepenses || 0)}
          </div>
          <div className="stat-meta">Toutes les dépenses enregistrées</div>
        </div>

        <div className="stat-card" style={{ borderColor: (stats?.soldeNet || 0) >= 0 ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)" }}>
          <div className="stat-icon" style={{ background: (stats?.soldeNet || 0) >= 0 ? "var(--success-bg)" : "var(--danger-bg)", color: (stats?.soldeNet || 0) >= 0 ? "var(--success)" : "var(--danger)" }}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23"/>
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
            </svg>
          </div>
          <div className="stat-label">Solde Net</div>
          <div className="stat-value" style={{ color: (stats?.soldeNet || 0) >= 0 ? "var(--success)" : "var(--danger)" }}>
            {formatCurrency(stats?.soldeNet || 0)}
          </div>
          <div className="stat-meta">Recettes – Dépenses</div>
        </div>

        <div className="stat-card gold">
          <div className="stat-icon gold">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="2" y="5" width="20" height="14" rx="2"/>
              <line x1="2" y1="10" x2="22" y2="10"/>
            </svg>
          </div>
          <div className="stat-label">Cotisations validées</div>
          <div className="stat-value" style={{ color: "var(--accent-gold)" }}>
            {formatCurrency(stats?.totalCotisations || 0)}
          </div>
          <div className="stat-meta">{stats?.cotisationsEnAttente || 0} en attente de validation</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-card-header">
            <div className="chart-card-title">📊 Recettes vs Dépenses (6 derniers mois)</div>
          </div>
          <div className="chart-wrapper">
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

        <div className="chart-card">
          <div className="chart-card-header">
            <div className="chart-card-title">🍩 Répartition Globale</div>
          </div>
          <div className="chart-wrapper">
            <Doughnut data={doughnutData} options={doughnutOptions} />
          </div>
          {stats && (
            <div style={{ textAlign: "center", marginTop: 12 }}>
              <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Solde : </span>
              <span style={{ fontSize: 18, fontWeight: 800, color: (stats.soldeNet >= 0) ? "var(--success)" : "var(--danger)" }}>
                {formatCurrency(stats.soldeNet)}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Pending Alerts */}
      {!role.startsWith("MEMBRE") && (stats?.cotisationsEnAttente || 0) > 0 && (
        <div className="alert alert-warning" style={{ marginBottom: 20 }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
            <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
          </svg>
          <strong>{stats?.cotisationsEnAttente}</strong> cotisation(s) en attente de validation.
          {stats?.rapportsProjetsEnAttente ? ` · ${stats.rapportsProjetsEnAttente} rapport(s) de projet à approuver.` : ""}
        </div>
      )}

      {/* Recent Transactions */}
      {!role.startsWith("MEMBRE") && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {/* Recent Cotisations */}
          <div className="table-card">
            <div className="table-card-header">
              <div className="table-card-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
                </svg>
                Dernières Cotisations
              </div>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Membre</th>
                  <th>Montant</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {recentCotisations.length === 0 ? (
                  <tr><td colSpan={3} className="table-empty"><p>Aucune cotisation</p></td></tr>
                ) : recentCotisations.map((c: any) => (
                  <tr key={c.id}>
                    <td>{c.membre?.prenom} {c.membre?.nom}</td>
                    <td><span className="amount-positive">{formatCurrency(c.montant)}</span></td>
                    <td><StatusBadge statut={c.statut} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Recent Depenses */}
          <div className="table-card">
            <div className="table-card-header">
              <div className="table-card-title">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="23 18 13.5 8.5 8.5 13.5 1 6"/><polyline points="17 18 23 18 23 12"/>
                </svg>
                Dernières Dépenses
              </div>
            </div>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Date</th>
                  <th>Montant</th>
                </tr>
              </thead>
              <tbody>
                {recentDepenses.length === 0 ? (
                  <tr><td colSpan={3} className="table-empty"><p>Aucune dépense</p></td></tr>
                ) : recentDepenses.map((d: any) => (
                  <tr key={d.id}>
                    <td style={{ maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d.description}</td>
                    <td style={{ color: "var(--text-secondary)", fontSize: 13 }}>{formatDate(d.date)}</td>
                    <td><span className="amount-negative">{formatCurrency(d.montant)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Member view */}
      {role.startsWith("MEMBRE") && (
        <div className="card" style={{ textAlign: "center", padding: 48 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🏦</div>
          <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Bienvenue sur la plateforme JCI</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>
            Utilisez le menu pour soumettre vos cotisations et suivre leur statut.
          </p>
        </div>
      )}
    </div>
  );
}
