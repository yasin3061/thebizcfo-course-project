import { GST_RATES } from "@/domain/gst";

/** The choices inside a "GST rate" box. */
export function GstRateOptions() {
  return GST_RATES.map((rate) => (
    <option key={rate} value={rate}>
      {rate}%
    </option>
  ));
}
