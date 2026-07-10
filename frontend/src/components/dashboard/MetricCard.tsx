import { Card, CardBody } from "@/components/ui/Card";

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  tone?: "default" | "warn";
}

export function MetricCard({ label, value, sub, tone = "default" }: MetricCardProps) {
  return (
    <Card>
      <CardBody>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p
          className={`mt-1 text-2xl font-bold tracking-tight ${
            tone === "warn" ? "text-amber-600" : "text-slate-900"
          }`}
        >
          {value}
        </p>
        {sub && <p className="mt-0.5 text-[11px] text-slate-400">{sub}</p>}
      </CardBody>
    </Card>
  );
}
