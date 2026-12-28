import { GlassSurface, HStack, Icon } from "@mulbit/react";

const paths = ["M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z", "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM20 20l-4.8-4.8", "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.6-3.6 3.7-5.5 7.5-5.5s6.9 1.9 7.5 5.5"];

export default function DoOneStyle() {
  return (
    <GlassSurface style={{ padding: "16px 24px" }}>
      <HStack gap="x6">
        {paths.map((d) => (
          <Icon key={d} size="large">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={d} />
            </svg>
          </Icon>
        ))}
      </HStack>
    </GlassSurface>
  );
}
