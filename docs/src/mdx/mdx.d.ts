declare module "*.mdx" {
  import type { ComponentType } from "react";
  const Page: ComponentType<{ components?: Record<string, unknown> }>;
  export default Page;
}
