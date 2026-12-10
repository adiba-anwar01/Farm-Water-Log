import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Shows the CSV upload report: saved / flagged / rejected counts and the rejected rows.
export default function UploadResult({ result }) {
  const stats = [
    { label: "Saved", value: result.saved, className: "text-green-700" },
    { label: "Flagged", value: result.flagged, className: "text-amber-600" },
    { label: "Rejected", value: result.rejected.length, className: "text-destructive" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border p-3 text-center">
            <p className={`text-2xl font-semibold ${stat.className}`}>{stat.value}</p>
            <p className="text-xs text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Flagged rows are saved but left out of the summary.
      </p>

      {result.rejected.length === 0 ? (
        <p className="text-sm text-muted-foreground">No rows were rejected.</p>
      ) : (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Row</TableHead>
                <TableHead>Reason rejected</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {result.rejected.map((rejection) => (
                <TableRow key={rejection.row}>
                  <TableCell>{rejection.row}</TableCell>
                  <TableCell className="whitespace-normal">{rejection.reason}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
