export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat("fr-TN", {
    style: "currency",
    currency: "TND",
    minimumFractionDigits: 3,
  }).format(amount);
};

export const formatDate = (date: string | Date): string => {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
};

export const formatDatetime = (date: string | Date): string => {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
};

export const getRoleLabel = (role: string): string => {
  const labels: Record<string, string> = {
    ADMIN: "Administrateur",
    TRESORIER: "Trésorier",
    DIRECTEUR_PROJET: "Directeur de Projet",
    MEMBRE: "Membre",
  };
  return labels[role] || role;
};

export const getStatutLabel = (statut: string): string => {
  const labels: Record<string, string> = {
    EN_ATTENTE: "En attente",
    VALIDE: "Validé",
    REJETE: "Rejeté",
    SOUMIS: "Soumis",
    APPROUVE: "Approuvé",
  };
  return labels[statut] || statut;
};

export const getStatutColor = (statut: string): string => {
  const colors: Record<string, string> = {
    EN_ATTENTE: "warning",
    VALIDE: "success",
    REJETE: "danger",
    SOUMIS: "info",
    APPROUVE: "success",
  };
  return colors[statut] || "info";
};

export const getMonthName = (month: number): string => {
  const months = [
    "Jan", "Fév", "Mar", "Avr", "Mai", "Jun",
    "Jul", "Aoû", "Sep", "Oct", "Nov", "Déc",
  ];
  return months[month] || "";
};

export const getLast6Months = (): { label: string; year: number; month: number }[] => {
  const result = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({
      label: `${getMonthName(d.getMonth())} ${d.getFullYear()}`,
      year: d.getFullYear(),
      month: d.getMonth(),
    });
  }
  return result;
};
