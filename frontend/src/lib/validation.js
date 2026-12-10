// Client-side form validation. The backend repeats these checks,
// so these exist only to give the user instant feedback.
import { todayIsoDate } from "@/lib/dates";

export const IRRIGATION_TYPES = ["flood", "drip", "sprinkler"];

// Each function returns { fieldName: "error message" }; an empty object means valid.

export function validateFarmForm(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "Name is required";
  if (!values.owner_name.trim()) errors.owner_name = "Owner name is required";
  if (!values.crop.trim()) errors.crop = "Crop is required";
  if (!(Number(values.area_hectares) > 0)) errors.area_hectares = "Area must be greater than 0";
  if (!IRRIGATION_TYPES.includes(values.irrigation_type)) {
    errors.irrigation_type = "Choose an irrigation type";
  }
  if (!values.automation_installed_on) {
    errors.automation_installed_on = "Automation date is required";
  }
  return errors;
}

export function validateReadingForm(values) {
  const errors = {};
  if (!values.reading_date) {
    errors.reading_date = "Date is required";
  } else if (values.reading_date > todayIsoDate()) {
    errors.reading_date = "Date cannot be in the future";
  }
  if (values.volume_m3 === "") {
    errors.volume_m3 = "Volume is required";
  } else if (Number(values.volume_m3) < 0) {
    errors.volume_m3 = "Volume cannot be negative";
  }
  return errors;
}
