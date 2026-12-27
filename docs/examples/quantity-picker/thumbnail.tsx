import { QuantityPicker } from "mulbit";

export default function Thumbnail() {
  return <QuantityPicker aria-label="수량" variant="glass" size="large" defaultValue={2} />;
}
