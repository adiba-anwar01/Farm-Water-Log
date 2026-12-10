import { Award, Droplets, Info, PiggyBank, TrendingDown, Waves } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Card, CardDescription, CardFooter, CardHeader } from "@/components/ui/card";
import { formatNumber } from "@/lib/format";

// The API already rounds to 2 decimals; show them all so the numbers match exactly.
function buildCards(summary) {
  return [
    {
      label: "Baseline daily use",
      value: `${formatNumber(summary.baseline_daily, 2)} m³`,
      note: `${summary.baseline_readings_count} readings before automation`,
      icon: Droplets,
      iconClass: "bg-sky-100 text-sky-700",
    },
    {
      label: "Post-automation daily use",
      value: `${formatNumber(summary.post_daily, 2)} m³`,
      note: `${summary.post_readings_count} readings after automation`,
      icon: Waves,
      iconClass: "bg-teal-100 text-teal-700",
    },
    {
      label: "Reduction",
      value: `${formatNumber(summary.reduction_percent, 2)}%`,
      note: "Drop in average daily use",
      icon: TrendingDown,
      iconClass: "bg-emerald-100 text-emerald-700",
    },
    {
      label: "Water saved",
      value: `${formatNumber(summary.water_saved_m3, 2)} m³`,
      note: "Across all post-automation days",
      icon: PiggyBank,
      iconClass: "bg-cyan-100 text-cyan-700",
    },
    {
      label: "Credits earned",
      value: summary.credits,
      note: "1 credit = 1,000 m³ saved",
      icon: Award,
      iconClass: "bg-amber-100 text-amber-700",
    },
  ];
}

export default function SummaryCards({ summary }) {
  if (summary.status === "insufficient_data") {
    return (
      <Alert className="border-amber-300 bg-amber-50 text-amber-900">
        <Info />
        <AlertTitle>Not enough data for a summary yet</AlertTitle>
        <AlertDescription className="text-amber-800">
          {summary.message} Currently: {summary.baseline_readings_count} baseline and{" "}
          {summary.post_readings_count} post-automation readings. Check that the farm's
          automation date falls between its first and last reading.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {buildCards(summary).map(({ label, value, note, icon: Icon, iconClass }) => (
        <Card key={label} size="sm">
          <CardHeader className="gap-2">
            <div className="flex items-center gap-2">
              <span className={`flex size-8 items-center justify-center rounded-lg ${iconClass}`}>
                <Icon className="size-4" />
              </span>
              <CardDescription className="font-medium text-foreground/80">{label}</CardDescription>
            </div>
            <p className="text-2xl font-bold">{value}</p>
          </CardHeader>
          <CardFooter className="text-xs text-muted-foreground">{note}</CardFooter>
        </Card>
      ))}
    </div>
  );
}
