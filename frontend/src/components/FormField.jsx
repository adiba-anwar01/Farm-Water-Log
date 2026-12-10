import { Label } from "@/components/ui/label";

// A label, an input (passed as children) and an optional validation error below it.
export default function FormField({ id, label, error, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
