import { useState } from "react";
import { CurrentConditionsCard } from "@/ui/components/CurrentConditionsCard";
import { MonthlyRecordsCard } from "@/ui/components/MonthlyRecordsCard";
import { DateRangeFilter } from "@/ui/components/DateRangeFilter";
import { MetricSelector } from "@/ui/components/MetricSelector";
import { WeatherChart } from "@/ui/components/WeatherChart";
import { AgroIndicesCard } from "@/ui/components/AgroIndicesCard";
import { PhytosanitaryAlertsCard } from "@/ui/components/PhytosanitaryAlertsCard";
import { useLatestReading } from "@/application/hooks/useLatestReading";
import { useHistoricalData } from "@/application/hooks/useHistoricalData";
import type { DateRange, MetricType } from "@/domain/types";

function last7Days(): DateRange {
  const end = new Date();
  const start = new Date();
  start.setDate(end.getDate() - 7);
  return { start: toISODate(start), end: toISODate(end) };
}

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function Dashboard() {
  const [city, setCity] = useState<string>("varginha");
  const [range, setRange] = useState<DateRange>(last7Days());
  const [metric, setMetric] = useState<MetricType>("temperature");

  const { data: latestData } = useLatestReading(city);
  const { data, isLoading, isError } = useHistoricalData(range, metric, city);

  const nowMs = Date.now();
  const pastReadings = data?.filter((r) => new Date(r.timestamp).getTime() <= nowMs);

  const lastUpdated = latestData?.reading?.timestamp
    ? new Date(latestData.reading.timestamp).toLocaleString("pt-BR")
    : null;

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <h1>Estação Meteorológica</h1>
        {lastUpdated && (
          <span className="header-timestamp">Atualizado: {lastUpdated}</span>
        )}
      </header>

      <CurrentConditionsCard city={city} />
      <div className="current-grid-row">
        <AgroIndicesCard city={city} />
      </div>
      <PhytosanitaryAlertsCard city={city} onCityChange={setCity} />
      <MonthlyRecordsCard city={city} />

      <section className="historical-section">
        <DateRangeFilter value={range} onChange={setRange} />
        <MetricSelector value={metric} onChange={setMetric} />
      </section>

      {isLoading && <p className="status-message">Carregando histórico…</p>}
      {isError && <p className="status-message status-message--error">Não foi possível carregar o histórico.</p>}
      {pastReadings && <WeatherChart data={pastReadings} metric={metric} />}
    </main>
  );
}
