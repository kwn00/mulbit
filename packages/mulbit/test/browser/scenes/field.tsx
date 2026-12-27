import { type FormEvent, useState } from "react";
import { ActionButton } from "../../../src/components/action-button/index.ts";
import { Dialog } from "../../../src/components/dialog/index.ts";
import { Field, FieldControl } from "../../../src/components/field/index.ts";
import { QuantityPicker } from "../../../src/components/quantity-picker/index.ts";
import { SearchField } from "../../../src/components/search-field/index.ts";
import { SelectField } from "../../../src/components/select/index.ts";
import { TextArea } from "../../../src/components/text-area/index.ts";
import { TextField } from "../../../src/components/text-field/index.ts";

const rooms = [
  { value: "sea", label: "바다가 보이는 방" },
  { value: "garden", label: "정원이 보이는 방", description: "반려동물과 함께 지낼 수 있어요" },
];

/** A whole form of them, on the page and in a dialog. */
function Form({ id }: { id: string }) {
  const [sent, setSent] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSent(new URLSearchParams(new FormData(event.currentTarget) as unknown as Record<string, string>).toString());
  };
  return (
    <form id={id} onSubmit={submit} style={{ display: "grid", gap: 20 }}>
      <TextField label="이름" name="name" autoComplete="name" required defaultValue="물빛" clearable />
      <SelectField label="객실" name="room" options={rooms} placeholder="객실 선택" defaultValue="garden" />
      <QuantityPicker label="인원" name="guests" defaultValue={2} min={1} max={8} />
      <TextArea label="요청 사항" indicator="선택" name="note" minRows={2} maxCount={30} />
      <output data-testid={`${id}-sent`} style={{ overflowWrap: "anywhere" }}>
        {decodeURIComponent(sent)}
      </output>
      <div style={{ display: "flex", gap: 8 }}>
        <ActionButton type="reset" variant="neutralWeak">
          처음으로
        </ActionButton>
        <ActionButton type="submit">예약하기</ActionButton>
      </div>
    </form>
  );
}

export default function Scene() {
  return (
    <div style={{ padding: 16, display: "grid", gap: 24, maxWidth: 440 }}>
      <div style={{ display: "grid", gap: 20, padding: 24, borderRadius: 32, background: "var(--mulbit-color-bg-layer-default)" }}>
        <Form id="page" />
        <Field label="직접 만든 입력" indicator="선택" description="어떤 입력이든 이름과 설명을 이어줘요">
          <FieldControl render={<input type="color" />} defaultValue="#0b8094" />
        </Field>
      </div>
      <Dialog.Root>
        <Dialog.Trigger render={<ActionButton variant="glass">예약 창 열기</ActionButton>} />
        <Dialog.Content title="예약">
          <Dialog.Body>
            <SearchField size="medium" placeholder="숙소 검색" style={{ marginBottom: 20 }} />
            <Form id="dialog" />
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Root>
    </div>
  );
}
