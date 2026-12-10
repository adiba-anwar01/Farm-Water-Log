import { ArrowLeft, FileUp, PenLine } from "lucide-react";
import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { getFarm } from "@/api/client";
import CsvUploadForm from "@/components/add-readings/CsvUploadForm";
import SingleReadingForm from "@/components/add-readings/SingleReadingForm";
import { ErrorState, LoadingState } from "@/components/StatusMessages";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAsync } from "@/hooks/useAsync";

export default function AddReadingsPage() {
  const { farmId } = useParams();
  const loadFarm = useCallback(() => getFarm(farmId), [farmId]);
  const { data: farm, error, loading } = useAsync(loadFarm);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState title="Could not load farm" message={error} />;

  return (
    <>
      <Button variant="ghost" size="sm" asChild>
        <Link to={`/farms/${farm.id}`}>
          <ArrowLeft /> Back to {farm.name}
        </Link>
      </Button>

      <div>
        <h1 className="text-2xl font-semibold">Add readings</h1>
        <p className="text-sm text-muted-foreground">
          Log daily meter readings for {farm.name}.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PenLine className="size-4 text-teal-700" /> Single reading
            </CardTitle>
            <CardDescription>Enter one day's meter reading.</CardDescription>
          </CardHeader>
          <CardContent>
            <SingleReadingForm farmId={farm.id} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileUp className="size-4 text-teal-700" /> Upload CSV
            </CardTitle>
            <CardDescription>
              Valid rows are saved; invalid rows are skipped and listed below.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CsvUploadForm farmId={farm.id} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
