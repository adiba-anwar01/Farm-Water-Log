import { useCallback, useState } from "react";
import { listFarms } from "@/api/client";
import AddFarmDialog from "@/components/farms/AddFarmDialog";
import CropFilter, { ALL_CROPS } from "@/components/farms/CropFilter";
import FarmsTable from "@/components/farms/FarmsTable";
import { EmptyState, ErrorState, LoadingState } from "@/components/StatusMessages";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAsync } from "@/hooks/useAsync";

// Unique crop names (lower-case, sorted) for the filter dropdown.
function getCropOptions(farms) {
  return [...new Set(farms.map((farm) => farm.crop.toLowerCase()))].sort();
}

export default function FarmsListPage() {
  const [crop, setCrop] = useState(ALL_CROPS);

  // All farms feed the crop dropdown; the table uses the API's ?crop= filter.
  const loadAllFarms = useCallback(() => listFarms(), []);
  const loadFilteredFarms = useCallback(
    () => listFarms(crop === ALL_CROPS ? undefined : crop),
    [crop]
  );
  const allFarms = useAsync(loadAllFarms);
  const farms = useAsync(loadFilteredFarms);

  function handleFarmCreated() {
    allFarms.reload();
    farms.reload();
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Farms</h1>
          <p className="text-sm text-muted-foreground">
            Registered farms and their irrigation automation dates.
          </p>
        </div>
        <AddFarmDialog onCreated={handleFarmCreated} />
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
          <CardTitle>All farms</CardTitle>
          <CropFilter crops={getCropOptions(allFarms.data ?? [])} value={crop} onChange={setCrop} />
        </CardHeader>
        <CardContent>
          {farms.loading && !farms.data && <LoadingState />}
          {farms.error && <ErrorState title="Could not load farms" message={farms.error} />}
          {farms.data?.length === 0 && (
            <EmptyState
              title={crop === ALL_CROPS ? "No farms yet" : `No farms growing ${crop}`}
              description={crop === ALL_CROPS ? "Use “Add farm” to register your first farm." : undefined}
            />
          )}
          {farms.data?.length > 0 && <FarmsTable farms={farms.data} />}
        </CardContent>
      </Card>
    </>
  );
}
