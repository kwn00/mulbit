import { type FormEvent, useState } from "react";
import { ActionButton, Popover, TextField, VStack } from "mulbit";

export default function Form() {
  const [open, setOpen] = useState(false);
  const [goal, setGoal] = useState("8,000");

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const steps = Number(new FormData(event.currentTarget).get("steps"));
    if (steps) setGoal(steps.toLocaleString());
    setOpen(false);
  }

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger render={<ActionButton variant="glass">{`하루 ${goal}걸음`}</ActionButton>} />
      <Popover.Content title="목표 바꾸기" material="thick">
        <form onSubmit={save}>
          <VStack gap="x3">
            <TextField aria-label="하루 걸음 수" name="steps" size="medium" inputMode="numeric" defaultValue={goal.replace(",", "")} suffix="걸음" />
            <ActionButton type="submit">저장하기</ActionButton>
          </VStack>
        </form>
      </Popover.Content>
    </Popover.Root>
  );
}
