import { useState } from "react";
import { BottomSheet } from "@mulbit/react";
import { ArrowLeft, ArrowRight } from "../icons.tsx";
import { NAV } from "../nav.ts";
import { NavList } from "./sidebar.tsx";
import { ui, usePanel } from "./store.ts";

/** Low it is glass with the page around it, and all the way up a page of its own. */
const HEIGHTS = [0.62, 1];

/** Opens on the list of the section one is in. One step back is the whole site. */
export function MobileMenu({ section, slug }: { section: string | undefined; slug: string }) {
  const open = usePanel() === "menu";
  const [picked, setPicked] = useState<string | null>();
  const id = picked === undefined ? section : picked;
  const shown = NAV.find((each) => each.id === id);
  return (
    <BottomSheet.Root
      open={open}
      snapPoints={HEIGHTS}
      onOpenChange={(next: boolean) => {
        if (next) return;
        ui.close();
        setPicked(undefined);
      }}
    >
      <BottomSheet.Content title={shown?.title ?? "메뉴"}>
        <BottomSheet.Body>
          <div className="sheet-nav">
            {shown ? (
              <>
                <button type="button" className="sheet-back" onClick={() => setPicked(null)}>
                  <ArrowLeft width="16" height="16" /> 전체 메뉴
                </button>
                <NavList section={shown} slug={slug} onNavigate={ui.close} />
              </>
            ) : (
              <ul>
                {NAV.map((each) => (
                  <li key={each.id}>
                    <button type="button" onClick={() => setPicked(each.id)}>
                      {each.title} <ArrowRight width="16" height="16" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </BottomSheet.Body>
      </BottomSheet.Content>
    </BottomSheet.Root>
  );
}
