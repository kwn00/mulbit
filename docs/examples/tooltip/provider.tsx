import { ActionButton, HStack, Tooltip, TooltipProvider } from "@mulbit/react";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const tools = [
  { name: "자르기", icon: icon("M7 3v14h14M3 7h14v14") },
  { name: "돌리기", icon: icon("M19 12a7 7 0 1 1-2.300-5.200M17 3v4h-4") },
  { name: "밝기", icon: icon("M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400") },
  { name: "글자 넣기", icon: icon("M5 7V5h14v2M12 5v14M9 19h6") },
];

export default function Provider() {
  return (
    <TooltipProvider delay={200}>
      <HStack gap="x2">
        {tools.map((tool) => (
          <Tooltip key={tool.name} content={tool.name} side="bottom">
            <ActionButton variant="glass" icon={tool.icon} aria-label={tool.name} />
          </Tooltip>
        ))}
      </HStack>
    </TooltipProvider>
  );
}
