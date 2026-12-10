import { ChevronRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatNumber } from "@/lib/format";

// Long values (e.g. a long farm name) wrap onto the next line instead of widening the column.
const CELL_CLASS = "whitespace-normal break-words align-middle";

// Farms table. Click anywhere on a row, or its "View details" button, to open the farm.
// `table-fixed` gives every data column the same width; the actions column has a fixed width.
export default function FarmsTable({ farms }) {
  const navigate = useNavigate();

  return (
    <Table className="min-w-3xl table-fixed">
      <TableHeader>
        <TableRow className="bg-muted/60 hover:bg-muted/60">
          <TableHead>Name</TableHead>
          <TableHead>Owner</TableHead>
          <TableHead>Crop</TableHead>
          <TableHead>Area (ha)</TableHead>
          <TableHead>Irrigation</TableHead>
          <TableHead>Automation date</TableHead>
          <TableHead className="w-36">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {farms.map((farm) => (
          <TableRow
            key={farm.id}
            onClick={() => navigate(`/farms/${farm.id}`)}
            className="cursor-pointer hover:bg-secondary/60"
          >
            <TableCell className={`${CELL_CLASS} font-semibold`}>{farm.name}</TableCell>
            <TableCell className={CELL_CLASS}>{farm.owner_name}</TableCell>
            <TableCell className={CELL_CLASS}>
              <Badge variant="secondary" className="h-auto rounded-md whitespace-normal capitalize">
                {farm.crop}
              </Badge>
            </TableCell>
            <TableCell className={CELL_CLASS}>{formatNumber(farm.area_hectares, 2)}</TableCell>
            <TableCell className={CELL_CLASS}>
              <Badge variant="outline" className="capitalize">
                {farm.irrigation_type}
              </Badge>
            </TableCell>
            <TableCell className={CELL_CLASS}>{formatDate(farm.automation_installed_on)}</TableCell>
            <TableCell className="text-right">
              <Button variant="outline" size="sm" asChild>
                {/* stopPropagation: the row's own click handler must not navigate a second time */}
                <Link to={`/farms/${farm.id}`} onClick={(event) => event.stopPropagation()}>
                  View details <ChevronRight />
                </Link>
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
