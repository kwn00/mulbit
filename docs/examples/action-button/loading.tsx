import { useState } from "react";
import { ActionButton } from "@mulbit/react";

export default function Loading() {
  const [saving, setSaving] = useState(false);

  function save() {
    setSaving(true);
    setTimeout(() => setSaving(false), 2000);
  }

  return (
    <ActionButton loading={saving} onClick={save}>
      변경 저장
    </ActionButton>
  );
}
