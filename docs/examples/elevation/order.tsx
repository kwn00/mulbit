import { GlassSurface, HStack, Text } from "mulbit";

const order = [
  ["페이지", "내용", "0"],
  ["bar", "상단과 하단 내비게이션", "100"],
  ["overlay", "Dialog와 Bottom Sheet", "1000"],
  ["popup", "Menu, Popover, Select", "1100"],
  ["snackbar", "Snackbar", "1200"],
  ["tooltip", "Tooltip", "1300"],
];

export default function Order() {
  return (
    <div style={{ position: "relative", width: "min(100%, 520px)", height: 5 * 50 + 72 }}>
      {order.map(([name, use, value], i) => (
        <GlassSurface
          key={name}
          elevation="floating"
          shape="none"
          style={{ position: "absolute", top: i * 50, left: `${i * 5}%`, width: "75%", height: 72, padding: "7px 18px", borderRadius: 20 }}
        >
          <HStack justify="between">
            <Text textStyle="t4" weight="semibold" tone="onGlass">
              {name}
            </Text>
            <Text textStyle="t4" tone="onGlassMuted" style={{ fontVariantNumeric: "tabular-nums" }}>
              {value}
            </Text>
          </HStack>
          <Text as="p" textStyle="t2" tone="onGlassMuted" maxLines={1}>
            {use}
          </Text>
        </GlassSurface>
      ))}
    </div>
  );
}
