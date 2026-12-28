import { Avatar, Card, Combobox, type ComboboxOption } from "@mulbit/react";

interface Person extends ComboboxOption {
  team: string;
}
const people: Person[] = [
  { value: "u1", label: "고은별", team: "디자인" },
  { value: "u2", label: "남도윤", team: "개발" },
  { value: "u3", label: "문서아", team: "디자인" },
  { value: "u4", label: "배이든", team: "고객지원" },
  { value: "u5", label: "서로운", team: "개발" },
  { value: "u6", label: "윤슬", team: "마케팅" },
];

export default function Parts() {
  return (
    <Card style={{ width: "min(100%, 340px)" }}>
      <Combobox.Root items={people} filter={({ label, team }, query) => label.includes(query) || team.startsWith(query)}>
        <Combobox.Input aria-label="맡을 사람" placeholder="이름이나 팀" clearable />
        <Combobox.Content<Person> empty="이름의 한 글자나 팀으로 찾아보세요">
          {({ value, label, team }) => (
            <Combobox.Item key={value} value={value} description={team} prefixIcon={<Avatar size="xsmall" fallback={label[0]} />}>
              {label}
            </Combobox.Item>
          )}
        </Combobox.Content>
      </Combobox.Root>
    </Card>
  );
}
