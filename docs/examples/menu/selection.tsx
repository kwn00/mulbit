import { useState } from "react";
import { ActionButton, HStack, List, ListItem, Menu, Text, VStack } from "@mulbit/react";

const files = [
  { name: "바다에서.jpg", size: 4.2, day: 3 },
  { name: "숲길.jpg", size: 2.8, day: 9 },
  { name: "겨울 호수.jpg", size: 5.1, day: 6 },
];

export default function Selection() {
  const [order, setOrder] = useState("recent");
  const [showSize, setShowSize] = useState(true);
  const [showDay, setShowDay] = useState(false);

  const sorted = [...files].sort((a, b) =>
    order === "name" ? a.name.localeCompare(b.name) : order === "size" ? b.size - a.size : b.day - a.day,
  );

  return (
    <VStack gap="x3" style={{ width: "min(100%, 300px)" }}>
      <HStack justify="between" style={{ paddingInlineStart: 16 }}>
        <Text weight="semibold">사진 {files.length}장</Text>
        <Menu.Root>
          <Menu.Trigger render={<ActionButton variant="glass" size="small">보기</ActionButton>} />
          <Menu.Content side="inline-end" sideOffset={8}>
            <Menu.RadioGroup label="정렬" value={order} onValueChange={setOrder}>
              <Menu.RadioItem value="recent">최근 순</Menu.RadioItem>
              <Menu.RadioItem value="name">이름 순</Menu.RadioItem>
              <Menu.RadioItem value="size">크기 순</Menu.RadioItem>
            </Menu.RadioGroup>
            <Menu.Separator />
            <Menu.Group label="표시">
              <Menu.CheckboxItem checked={showSize} onCheckedChange={setShowSize}>
                크기
              </Menu.CheckboxItem>
              <Menu.CheckboxItem checked={showDay} onCheckedChange={setShowDay}>
                찍은 날
              </Menu.CheckboxItem>
            </Menu.Group>
          </Menu.Content>
        </Menu.Root>
      </HStack>
      <List variant="inset" aria-label="사진">
        {sorted.map((file) => (
          <ListItem
            key={file.name}
            title={file.name}
            description={showDay && `5월 ${file.day}일`}
            suffix={showSize && `${file.size}MB`}
          />
        ))}
      </List>
    </VStack>
  );
}
