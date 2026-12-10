import { formatDate, formatNumber } from "@/lib/format";

// One-line description of a farm, shown under the page title.
export default function FarmInfo({ farm }) {
  const details = [
    `Owner: ${farm.owner_name}`,
    `Crop: ${farm.crop}`,
    `${formatNumber(farm.area_hectares, 2)} ha`,
    `${farm.irrigation_type} irrigation`,
    `Automation installed ${formatDate(farm.automation_installed_on)}`,
  ];

  return <p className="text-sm text-muted-foreground">{details.join(" · ")}</p>;
}
