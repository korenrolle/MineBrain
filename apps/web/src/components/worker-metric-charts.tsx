interface MetricPoint {
  recordedAt: string;
  hashrate: number | null;
  temperature: number | null;
}

export function WorkerMetricCharts({ metrics }: { metrics: MetricPoint[] }) {
  if (metrics.length === 0) {
    return (
      <div className="card lg:col-span-2">
        <h2 className="mb-2 text-lg font-semibold text-white">Metric Trends</h2>
        <p className="text-sm text-gray-500">No metric snapshots available yet.</p>
      </div>
    );
  }

  const hashratePoints = metrics.filter((m) => m.hashrate !== null);
  const temperaturePoints = metrics.filter((m) => m.temperature !== null);

  return (
    <div className="card lg:col-span-2">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-white">Metric Trends</h2>
        <p className="text-xs text-gray-500">
          Time range: last {metrics.length} snapshots ({formatTimestamp(metrics[0]?.recordedAt)} →{" "}
          {formatTimestamp(metrics[metrics.length - 1]?.recordedAt)})
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <SparklinePanel
          title="Hashrate over time"
          points={hashratePoints.map((m) => ({ recordedAt: m.recordedAt, value: m.hashrate ?? 0 }))}
          color="#22d3ee"
          unit="MH/s"
          emptyLabel="No hashrate points in selected time range"
        />
        <SparklinePanel
          title="Temperature over time"
          points={temperaturePoints.map((m) => ({ recordedAt: m.recordedAt, value: m.temperature ?? 0 }))}
          color="#f59e0b"
          unit="°C"
          emptyLabel="No temperature points in selected time range"
        />
      </div>
    </div>
  );
}

function SparklinePanel({
  title,
  points,
  color,
  unit,
  emptyLabel,
}: {
  title: string;
  points: Array<{ recordedAt: string; value: number }>;
  color: string;
  unit: string;
  emptyLabel: string;
}) {
  const chartHeight = 190;
  const chartWidth = 640;

  if (points.length < 2) {
    return (
      <div>
        <h3 className="mb-2 text-sm font-medium text-gray-300">{title}</h3>
        <div className="flex h-64 items-center justify-center rounded-lg border border-gray-800/80 bg-gray-950/40 text-sm text-gray-500">
          {emptyLabel}
        </div>
      </div>
    );
  }

  const values = points.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = Math.max(max - min, 1);

  const path = points
    .map((point, index) => {
      const x = (index / (points.length - 1)) * chartWidth;
      const y = chartHeight - ((point.value - min) / range) * chartHeight;
      return `${index === 0 ? "M" : "L"}${x.toFixed(2)} ${y.toFixed(2)}`;
    })
    .join(" ");

  const latest = points[points.length - 1];

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-300">{title}</h3>
        <span className="text-xs text-gray-400">
          Latest: {latest.value.toFixed(1)} {unit}
        </span>
      </div>
      <div className="rounded-lg border border-gray-800/80 bg-gray-950/40 p-3">
        <svg
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          role="img"
          aria-label={title}
          className="h-56 w-full"
        >
          <line x1="0" y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke="#374151" strokeWidth="1" />
          <line x1="0" y1="0" x2="0" y2={chartHeight} stroke="#374151" strokeWidth="1" />
          <path d={path} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
        </svg>
        <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
          <span>{formatShortTime(points[0].recordedAt)}</span>
          <span>{formatShortTime(latest.recordedAt)}</span>
        </div>
      </div>
    </div>
  );
}

function formatTimestamp(value?: string) {
  if (!value) return "—";
  return new Date(value).toLocaleString();
}

function formatShortTime(value?: string) {
  if (!value) return "";
  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
