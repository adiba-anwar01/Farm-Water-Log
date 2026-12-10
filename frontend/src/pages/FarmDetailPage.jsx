import { ArrowLeft, Plus } from "lucide-react";
import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { getFarm, getSummary, listReadings } from "@/api/client";
import FarmInfo from "@/components/farm-detail/FarmInfo";
import ReadingsChart from "@/components/farm-detail/ReadingsChart";
import ReadingsTable from "@/components/farm-detail/ReadingsTable";
import SummaryCards from "@/components/farm-detail/SummaryCards";
import { EmptyState, ErrorState, LoadingState } from "@/components/StatusMessages";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAsync } from "@/hooks/useAsync";

async function loadFarmDetail(farmId) {
  const [farm, summary, readings] = await Promise.all([
    getFarm(farmId),
    getSummary(farmId),
    listReadings(farmId),
  ]);
  return { farm, summary, readings };
}

export default function FarmDetailPage() {
  const { farmId } = useParams();
  const loadDetail = useCallback(() => loadFarmDetail(farmId), [farmId]);
  const { data, error, loading } = useAsync(loadDetail);

  if (loading) return <LoadingState rows={6} />;
  if (error) {
    return (
      <>
        <BackToFarms />
        <ErrorState title="Could not load farm" message={error} />
      </>
    );
  }

  const { farm, summary, readings } = data;
  const addReadingsButton = (
    <Button asChild>
      <Link to={`/farms/${farm.id}/readings/new`}>
        <Plus /> Add readings
      </Link>
    </Button>
  );

  return (
    <>
      <BackToFarms />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">{farm.name}</h1>
          <FarmInfo farm={farm} />
        </div>
        {addReadingsButton}
      </div>

      {readings.length === 0 ? (
        <EmptyState
          title="No readings yet"
          description="Add readings one at a time or upload a CSV to see the summary and chart."
        >
          {addReadingsButton}
        </EmptyState>
      ) : (
        <>
          <SummaryCards summary={summary} />

          <Card>
            <CardHeader>
              <CardTitle>Daily water use</CardTitle>
              <CardDescription>
                Flagged readings are shown in red and excluded from the summary.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ReadingsChart readings={readings} automationDate={farm.automation_installed_on} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Readings</CardTitle>
              <CardDescription>{readings.length} readings, sorted by date.</CardDescription>
            </CardHeader>
            <CardContent>
              <ReadingsTable readings={readings} />
            </CardContent>
          </Card>
        </>
      )}
    </>
  );
}

function BackToFarms() {
  return (
    <Button variant="ghost" size="sm" asChild>
      <Link to="/">
        <ArrowLeft /> All farms
      </Link>
    </Button>
  );
}
