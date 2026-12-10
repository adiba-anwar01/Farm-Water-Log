import { CheckCircle2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { addReading } from "@/api/client";
import FormField from "@/components/FormField";
import { ErrorState } from "@/components/StatusMessages";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { todayIsoDate } from "@/lib/dates";
import { formatDate } from "@/lib/format";
import { validateReadingForm } from "@/lib/validation";

const EMPTY_FORM = { reading_date: "", volume_m3: "" };

export default function SingleReadingForm({ farmId }) {
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [savedReading, setSavedReading] = useState(null);
  const [saving, setSaving] = useState(false);

  function updateField(field, value) {
    setValues((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSavedReading(null);
    setServerError(null);

    const formErrors = validateReadingForm(values);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) {
      return;
    }

    setSaving(true);
    try {
      const reading = await addReading(farmId, {
        reading_date: values.reading_date,
        volume_m3: Number(values.volume_m3),
      });
      setSavedReading(reading);
      setValues(EMPTY_FORM);
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="reading_date" label="Date" error={errors.reading_date}>
          <Input
            id="reading_date"
            type="date"
            max={todayIsoDate()}
            value={values.reading_date}
            onChange={(event) => updateField("reading_date", event.target.value)}
            aria-invalid={Boolean(errors.reading_date)}
          />
        </FormField>
        <FormField id="volume_m3" label="Volume (m³)" error={errors.volume_m3}>
          <Input
            id="volume_m3"
            type="number"
            min="0"
            step="0.1"
            value={values.volume_m3}
            onChange={(event) => updateField("volume_m3", event.target.value)}
            aria-invalid={Boolean(errors.volume_m3)}
          />
        </FormField>
      </div>

      <Button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save reading"}
      </Button>

      {serverError && <ErrorState title="Reading not saved" message={serverError} />}
      {savedReading && <SavedReadingMessage reading={savedReading} />}
    </form>
  );
}

function SavedReadingMessage({ reading }) {
  const date = formatDate(reading.reading_date);
  if (reading.is_flagged) {
    return (
      <Alert>
        <TriangleAlert className="text-amber-600" />
        <AlertTitle>Saved for {date}, but flagged</AlertTitle>
        <AlertDescription>{reading.flag_reason}</AlertDescription>
      </Alert>
    );
  }
  return (
    <Alert>
      <CheckCircle2 className="text-green-600" />
      <AlertTitle>Reading saved for {date}</AlertTitle>
    </Alert>
  );
}
