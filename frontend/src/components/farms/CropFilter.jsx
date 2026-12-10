import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const ALL_CROPS = "all";

// Dropdown to filter the farm list by crop.
export default function CropFilter({ crops, value, onChange }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full sm:w-48" aria-label="Filter by crop">
        <SelectValue />
      </SelectTrigger>
      {/* "popper" opens the list below the box (the default places it over the box) */}
      <SelectContent position="popper">
        <SelectItem value={ALL_CROPS}>All crops</SelectItem>
        {crops.map((crop) => (
          <SelectItem key={crop} value={crop} className="capitalize">
            {crop}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
