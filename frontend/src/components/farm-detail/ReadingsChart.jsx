import { CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from "recharts";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { dateToTimestamp } from "@/lib/dates";
import { formatDate } from "@/lib/format";

const chartConfig = {
  volume: { label: "Daily volume (m³)", color: "var(--chart-1)" },
  flagged: { label: "Flagged reading (m³)", color: "var(--destructive)" },
};

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// Normal and flagged volumes go in separate series so flagged
// points can be drawn in a different colour and kept off the main line.
function toChartData(readings) {
  return readings.map((reading) => ({
    timestamp: dateToTimestamp(reading.reading_date),
    reading_date: reading.reading_date,
    volume: reading.is_flagged ? null : reading.volume_m3,
    flagged: reading.is_flagged ? reading.volume_m3 : null,
  }));
}

export default function ReadingsChart({ readings, automationDate }) {
  const data = toChartData(readings);
  const automationTimestamp = dateToTimestamp(automationDate);

  // Widen the x-axis if needed so the automation date is always visible.
  const xDomain = [
    Math.min(data[0].timestamp, automationTimestamp),
    Math.max(data[data.length - 1].timestamp, automationTimestamp),
  ];

  return (
    <ChartContainer config={chartConfig} className="aspect-auto h-80 w-full">
      <ComposedChart data={data} margin={{ top: 24, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="timestamp"
          type="number"
          scale="time"
          domain={xDomain}
          tickFormatter={(timestamp) => shortDate.format(timestamp)}
          tickMargin={8}
          minTickGap={32}
        />
        <YAxis width={48} tickMargin={4} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => formatDate(payload[0].payload.reading_date)}
            />
          }
        />
        <ChartLegend content={<ChartLegendContent />} />
        <ReferenceLine
          x={automationTimestamp}
          stroke="var(--foreground)"
          strokeDasharray="4 4"
          label={{
            value: `Automation installed (${formatDate(automationDate)})`,
            position: "top",
            fill: "var(--foreground)",
            fontSize: 12,
          }}
        />
        <Line
          dataKey="volume"
          stroke="var(--color-volume)"
          strokeWidth={2}
          dot={false}
          connectNulls
          isAnimationActive={false}
        />
        <Line
          dataKey="flagged"
          stroke="var(--color-flagged)"
          strokeWidth={0}
          dot={{ r: 5, fill: "var(--color-flagged)", stroke: "var(--color-flagged)" }}
          activeDot={{ r: 6 }}
          isAnimationActive={false}
        />
      </ComposedChart>
    </ChartContainer>
  );
}
