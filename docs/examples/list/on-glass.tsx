import { Avatar, GlassSurface, List, ListHeader, ListItem } from "@mulbit/react";

const people = [
  ["leaf", "나무", "2km"],
  ["dawn", "이서연", "3.4km"],
  ["mist", "하늘", "7km"],
] as const;

export default function OnGlass() {
  return (
    <GlassSurface material="thick" elevation="floating" style={{ width: "min(100%, 320px)", paddingBlockStart: 10 }}>
      <ListHeader headingLevel={3} id="near">
        가까이 있는 친구
      </ListHeader>
      <List aria-labelledby="near">
        {people.map(([picture, name, far]) => (
          <ListItem key={name} onClick={() => {}} prefix={<Avatar size="small" src={`./bg/${picture}.webp`} />} title={name} suffix={far} />
        ))}
      </List>
    </GlassSurface>
  );
}
