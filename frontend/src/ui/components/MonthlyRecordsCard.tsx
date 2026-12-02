import { useState } from "react";
import { useMonthlyRecords } from "@/application/hooks/useMonthlyRecords";
import type { MetricRecord } from "@/domain/types";

interface MonthlyRecordsCardProps {
  city?: string;
}

const MONTHS = [
  { value: 1, label: "Janeiro" },
  { value: 2, label: "Fevereiro" },
  { value: 3, label: "Março" },
  { value: 4, label: "Abril" },
  { value: 5, label: "Maio" },
  { value: 6, label: "Junho" },
  { value: 7, label: "Julho" },
  { value: 8, label: "Agosto" },
  { value: 9, label: "Setembro" },
  { value: 10, label: "Outubro" },
  { value: 11, label: "Novembro" },
  { value: 12, label: "Dezembro" },
];

function getAvailableYears(currentYear: number): number[] {
  const startYear = 2025;
  const maxYear = Math.max(startYear, currentYear);
  const years: number[] = [];
  for (let y = maxYear; y >= startYear; y--) {
    years.push(y);
  }
  return years;
}

function formatMonthYear(monthStr: string): string {
  const parts = monthStr.split("-");
  if (parts.length === 2) {
    return `${parts[1]}/${parts[0]}`;
  }
  return monthStr;
}

export function MonthlyRecordsCard({ city }: MonthlyRecordsCardProps = {}) {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState<number>(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState<number>(now.getMonth() + 1);

  const years = getAvailableYears(now.getFullYear());

  const { data, isLoading, isError } = useMonthlyRecords(selectedYear, selectedMonth, city);

  const formatDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  const renderMetric = (label: string, record: MetricRecord, unit: string) => {
    if (record.max_value == null && record.min_value == null) {
      return (
        <div className="monthly-record">
          <strong>{label}:</strong> sem dados ainda
        </div>
      );
    }

    return (
      <div className="monthly-record">
        <strong>{label}:</strong>
        <ul className="monthly-record-list">
          {record.max_value != null && record.max_date != null && (
            <li>Máx: {record.max_value}{unit} em {formatDate(record.max_date)}</li>
          )}
          {record.min_value != null && record.min_date != null && (
            <li>Mín: {record.min_value}{unit} em {formatDate(record.min_date)}</li>
          )}
        </ul>
      </div>
    );
  };

  const displayPeriod = data?.month
    ? formatMonthYear(data.month)
    : `${String(selectedMonth).padStart(2, "0")}/${selectedYear}`;

  return (
    <div className="card monthly-records-card">
      <div className="monthly-records-top">
        <h3 className="monthly-records-header">Recordes do Mês ({displayPeriod})</h3>
        <div className="monthly-records-filters">
          <select
            aria-label="Selecionar mês"
            className="monthly-records-select"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
          >
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            aria-label="Selecionar ano"
            className="monthly-records-select"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <p className="status-message">Carregando recordes do mês…</p>
      ) : isError || !data ? (
        <p className="status-message status-message--error">Sem recordes disponíveis.</p>
      ) : (
        <div className="monthly-records-body">
          {renderMetric("Temperatura", data.temperature, "°C")}
          {renderMetric("Umidade", data.humidity, "%")}
          {renderMetric("Pressão", data.pressure, "hPa")}
        </div>
      )}
    </div>
  );
}
