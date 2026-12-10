import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

const SOURCE_LABELS = { manual: "Manual", csv: "CSV" };

// Readings in date order. Flagged rows are highlighted and show the flag reason.
export default function ReadingsTable({ readings }) {
  return (
    <div className="max-h-[28rem] overflow-auto rounded-md border">
      <Table>
        <TableHeader className="sticky top-0 bg-muted">
          <TableRow>
            <TableHead>Date</TableHead>
            <TableHead className="text-right">Volume (m³)</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {readings.map((reading) => (
            <TableRow
              key={reading.id}
              className={cn(reading.is_flagged && "bg-red-50 hover:bg-red-100")}
            >
              <TableCell>{formatDate(reading.reading_date)}</TableCell>
              <TableCell className="text-right">{formatNumber(reading.volume_m3)}</TableCell>
              <TableCell>{SOURCE_LABELS[reading.source]}</TableCell>
              <TableCell className="whitespace-normal">
                {reading.is_flagged ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge className="bg-red-600 text-white">Flagged</Badge>
                    <span className="text-sm font-medium text-red-700">{reading.flag_reason}</span>
                  </div>
                ) : (
                  <Badge className="bg-emerald-100 text-emerald-800">OK</Badge>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
