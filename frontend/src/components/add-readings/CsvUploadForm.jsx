import { Upload } from "lucide-react";
import { useState } from "react";
import { uploadReadingsCsv } from "@/api/client";
import UploadResult from "@/components/add-readings/UploadResult";
import FormField from "@/components/FormField";
import { ErrorState } from "@/components/StatusMessages";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function CsvUploadForm({ farmId }) {
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState(null);
  const [serverError, setServerError] = useState(null);
  const [result, setResult] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setResult(null);
    setServerError(null);

    if (!file) {
      setFileError("Choose a CSV file to upload");
      return;
    }
    setFileError(null);

    setUploading(true);
    try {
      setResult(await uploadReadingsCsv(farmId, file));
    } catch (error) {
      setServerError(error.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField id="csv_file" label="CSV file" error={fileError}>
        <Input
          id="csv_file"
          type="file"
          accept=".csv,text/csv"
          onChange={(event) => setFile(event.target.files[0] ?? null)}
          aria-invalid={Boolean(fileError)}
        />
      </FormField>
      <p className="text-xs text-muted-foreground">
        Columns: <code>reading_date,volume_m3</code> (dates as YYYY-MM-DD).
      </p>

      <Button type="submit" disabled={uploading}>
        <Upload /> {uploading ? "Uploading..." : "Upload CSV"}
      </Button>

      {serverError && <ErrorState title="Upload failed" message={serverError} />}
      {result && <UploadResult result={result} />}
    </form>
  );
}
