import { Avatar, Card, List, ListItem, VStack } from "@mulbit/react";

const people = [
  ["leaf", "나무", "서귀포에 살아요"],
  ["reef", "이서연", "주말마다 바다에 가요"],
] as const;

export default function Variants() {
  return (
    <VStack gap="x5" style={{ width: "min(100%, 360px)" }}>
      <List variant="inset">
        {people.map(([picture, name, line]) => (
          <ListItem key={name} prefix={<Avatar src={`./bg/${picture}.webp`} />} title={name} description={line} />
        ))}
      </List>
      <Card padding="none">
        <List>
          {people.map(([picture, name, line]) => (
            <ListItem key={name} prefix={<Avatar src={`./bg/${picture}.webp`} />} title={name} description={line} />
          ))}
        </List>
      </Card>
    </VStack>
  );
}
