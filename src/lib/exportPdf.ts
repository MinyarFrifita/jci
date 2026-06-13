import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDatetime } from "./utils";

export interface ColumnDef<T> {
  header: string;
  accessor: (row: T) => string;
}

export function exportTableToPDF<T>(
  title: string,
  columns: ColumnDef<T>[],
  data: T[],
  filename: string
) {
  const doc = new jsPDF();
  
  // Title
  doc.setFontSize(18);
  doc.text(title, 14, 22);

  // Subtitle / Date
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Généré le: ${formatDatetime(new Date())}`, 14, 30);

  // Table Data
  const tableData = data.map(row => columns.map(col => col.accessor(row)));
  const headers = [columns.map(col => col.header)];

  autoTable(doc, {
    startY: 36,
    head: headers,
    body: tableData,
    theme: "striped",
    headStyles: {
      fillColor: [11, 87, 208], // primary blue color
      textColor: 255,
      fontStyle: "bold",
    },
    styles: {
      fontSize: 10,
      cellPadding: 4,
    },
    alternateRowStyles: {
      fillColor: [245, 247, 250],
    },
  });

  doc.save(`${filename}.pdf`);
}
