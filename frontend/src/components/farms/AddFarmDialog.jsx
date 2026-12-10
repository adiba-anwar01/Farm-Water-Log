import { Plus } from "lucide-react";
import { useState } from "react";
import { createFarm } from "@/api/client";
import FormField from "@/components/FormField";
import { ErrorState } from "@/components/StatusMessages";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IRRIGATION_TYPES, validateFarmForm } from "@/lib/validation";

const EMPTY_FORM = {
  name: "",
  owner_name: "",
  area_hectares: "",
  crop: "",
  irrigation_type: "",
  automation_installed_on: "",
};

// "Add farm" button that opens a dialog with the farm form.
export default function AddFarmDialog({ onCreated }) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [saving, setSaving] = useState(false);

  function updateField(field, value) {
    setValues((previous) => ({ ...previous, [field]: value }));
  }

  function handleOpenChange(isOpen) {
    setOpen(isOpen);
    if (!isOpen) {
      setValues(EMPTY_FORM);
      setErrors({});
      setServerError(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const formErrors = validateFarmForm(values);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) {
      return;
    }

    setSaving(true);
    setServerError(null);
    try {
      await createFarm({ ...values, area_hectares: Number(values.area_hectares) });
      handleOpenChange(false);
      onCreated();
    } catch (error) {
      setServerError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Add farm
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add farm</DialogTitle>
          <DialogDescription>Register a farm to start logging its water use.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="name" label="Farm name" error={errors.name}>
              <Input
                id="name"
                value={values.name}
                onChange={(event) => updateField("name", event.target.value)}
                aria-invalid={Boolean(errors.name)}
              />
            </FormField>

            <FormField id="owner_name" label="Owner name" error={errors.owner_name}>
              <Input
                id="owner_name"
                value={values.owner_name}
                onChange={(event) => updateField("owner_name", event.target.value)}
                aria-invalid={Boolean(errors.owner_name)}
              />
            </FormField>

            <FormField id="crop" label="Crop" error={errors.crop}>
              <Input
                id="crop"
                placeholder="e.g. sugarcane"
                value={values.crop}
                onChange={(event) => updateField("crop", event.target.value)}
                aria-invalid={Boolean(errors.crop)}
              />
            </FormField>

            <FormField id="area_hectares" label="Area (hectares)" error={errors.area_hectares}>
              <Input
                id="area_hectares"
                type="number"
                min="0"
                step="0.1"
                value={values.area_hectares}
                onChange={(event) => updateField("area_hectares", event.target.value)}
                aria-invalid={Boolean(errors.area_hectares)}
              />
            </FormField>

            <FormField id="irrigation_type" label="Irrigation type" error={errors.irrigation_type}>
              <Select
                value={values.irrigation_type}
                onValueChange={(value) => updateField("irrigation_type", value)}
              >
                <SelectTrigger
                  id="irrigation_type"
                  className="w-full"
                  aria-invalid={Boolean(errors.irrigation_type)}
                >
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {IRRIGATION_TYPES.map((type) => (
                    <SelectItem key={type} value={type} className="capitalize">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              id="automation_installed_on"
              label="Automation installed on"
              error={errors.automation_installed_on}
            >
              <Input
                id="automation_installed_on"
                type="date"
                value={values.automation_installed_on}
                onChange={(event) => updateField("automation_installed_on", event.target.value)}
                aria-invalid={Boolean(errors.automation_installed_on)}
              />
            </FormField>
          </div>

          {serverError && <ErrorState title="Could not save farm" message={serverError} />}

          <DialogFooter>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save farm"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
