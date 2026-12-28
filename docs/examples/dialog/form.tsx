import { type FormEvent, useState } from "react";
import { ActionButton, Card, CardHeader, CardMedia, Dialog, TextField } from "@mulbit/react";

export default function Form() {
  const [name, setName] = useState("여름 바다");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = String(new FormData(event.currentTarget).get("name")).trim();
    if (!next) return setError("앨범 이름을 적어주세요");
    setName(next);
    setOpen(false);
  }

  return (
    <Card style={{ width: "min(100%, 360px)" }}>
      <CardMedia ratio={2}>
        <img src="./bg/reef.webp" alt="" />
      </CardMedia>
      <CardHeader
        title={name}
        description="사진 48장"
        trailing={
          <Dialog.Root
            open={open}
            onOpenChange={(next) => {
              setOpen(next);
              setError("");
            }}
          >
            <Dialog.Trigger render={<ActionButton variant="neutralWeak" size="small">이름 바꾸기</ActionButton>} />
            <Dialog.Content title="앨범 이름 바꾸기" description="함께 보는 사람에게도 바뀐 이름으로 보여요.">
              <form onSubmit={save}>
                <Dialog.Body>
                  <TextField label="이름" name="name" defaultValue={name} maxCount={20} clearable errorMessage={error} />
                </Dialog.Body>
                <Dialog.Footer>
                  <Dialog.Close render={<ActionButton variant="neutralWeak">취소</ActionButton>} />
                  <ActionButton type="submit">저장하기</ActionButton>
                </Dialog.Footer>
              </form>
            </Dialog.Content>
          </Dialog.Root>
        }
      />
    </Card>
  );
}
