import { useState } from "react";
import allProps from "../../.generated/props.json";
import recipes from "../../../packages/mulbit/css/recipes.json";
import tokenFiles from "../../../packages/mulbit/css/tokens.json";
import { CopyButton } from "./copy.tsx";
import { Wide } from "./wide.tsx";

interface Prop {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description?: string;
  base?: boolean;
  /** From Base UI, and needed often. */
  main?: boolean;
}

/** What is written in backticks is code. */
export function Prose({ text }: { text: string }) {
  return text.split(/(`[^`]+`)/).map((part, i) => (part.startsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part));
}

/** The props of a component, read from its types. */
export function Props({ of }: { of: string }) {
  const list = (allProps as Record<string, Prop[]>)[of] ?? [];
  const [all, setAll] = useState(false);
  const own = list.filter((prop) => !prop.base || prop.main);
  // Props that Base UI brings along are many and seldom needed. With none of our own they are all there is.
  const shown = all || own.length === 0 ? list : own;
  const more = list.length - shown.length;
  if (!list.length) return <p>고유한 prop이 없습니다.</p>;
  return (
    <div className="props">
      {shown.map((prop) => (
        <div key={prop.name} className="prop">
          <div className="prop-head">
            <code className="prop-name">{prop.name}</code>
            {prop.required && <span className="prop-required">필수</span>}
            <code className="prop-type">{prop.type}</code>
          </div>
          {(prop.description || prop.default) && (
            <p>
              {prop.description && <Prose text={prop.description} />}
              {prop.default && (
                <span className="prop-default">
                  기본값 <Prose text={/^`|\s|[가-힣]/.test(prop.default) ? prop.default : `\`${prop.default}\``} />
                </span>
              )}
            </p>
          )}
        </div>
      ))}
      {more > 0 && (
        <button type="button" className="more" onClick={() => setAll(true)}>
          Base UI에서 물려받은 prop {more}개 더 보기
        </button>
      )}
    </div>
  );
}

/** The variants and class names of a recipe. */
export function Spec({ recipe: name }: { recipe: string }) {
  const recipe = (recipes as Array<{ name: string; slots?: string[]; variants?: Record<string, object>; defaultVariants?: Record<string, unknown> }>).find((each) => each.name === name);
  if (!recipe) return null;
  const type = name.replace(/(?:^|-)(\w)/g, (_, c: string) => c.toUpperCase());
  const props = Object.entries(allProps as Record<string, Prop[]>).flatMap(([key, list]) => (key.startsWith(type) ? list.map((prop) => prop.name) : []));
  // Some variants are the component's own business and no props.
  const axes = Object.entries(recipe.variants ?? {}).filter(([axis]) => !props.length || props.includes(axis));
  return (
    <>
      {axes.length > 0 && (
        <Wide>
          <table>
            <thead>
              <tr>
                <th>Variant</th>
                <th>값</th>
              </tr>
            </thead>
            <tbody>
              {axes.map(([axis, values]) => (
                <tr key={axis}>
                  <td>
                    <code>{axis}</code>
                  </td>
                  <td className="values">
                    <div>
                      {Object.keys(values).map((value) => (
                        <code key={value} data-default={String(recipe.defaultVariants?.[axis]) === value || undefined}>
                          {value}
                        </code>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Wide>
      )}
      <p className="slots">
        클래스 이름{" "}
        {(recipe.slots ?? [""]).map((slot) => (
          <code key={slot}>
            .mulbit-{name}
            {slot && `__${slot}`}
          </code>
        ))}
      </p>
    </>
  );
}

interface Token {
  id: string;
  variable: string;
  description?: string;
  collection: string;
  resolved: Record<string, string>;
}
export const TOKENS = (tokenFiles as unknown as Array<{ tokens: Token[] }>).flatMap((file) => file.tokens);

function Sample({ token, mode }: { token: Token; mode: string }) {
  const value = token.resolved[mode]!;
  if (/^#[0-9a-f]{6,8}$/i.test(value)) return <i className="swatch" style={{ "--swatch": value } as React.CSSProperties} />;
  if (token.id.startsWith("radius.")) return <i className="sample-radius" style={{ borderRadius: `min(${value}, 100%)` }} />;
  if (token.id.startsWith("dimension.") && value.endsWith("px")) return <i className="sample-size" style={{ width: value }} />;
  if (token.id.startsWith("shadow.")) return <i className="sample-shadow" style={{ boxShadow: value }} />;
  return null;
}

/** Tokens whose id starts with `prefix`. Those with a light and a dark value show both. */
export function Tokens({ prefix, except }: { prefix: string; except?: string }) {
  const list = TOKENS.filter((token) => token.id.startsWith(prefix) && !(except && token.id.startsWith(except)));
  const themed = list.some((token) => token.collection === "color");
  const modes = themed ? ["light", "dark"] : ["default"];
  return (
    <Wide className="tokens">
      <table>
        <thead>
          <tr>
            <th>이름</th>
            {modes.map((mode) => (
              <th key={mode}>{mode === "light" ? "Light" : mode === "dark" ? "Dark" : "값"}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((token) => (
            <tr key={token.id}>
              <td>
                <span className="token-name">
                  <code>{token.id}</code>
                  <CopyButton text={() => `var(${token.variable})`} label={`${token.variable} 복사`} />
                </span>
                {token.description && <small>{token.description}</small>}
              </td>
              {modes.map((mode) => (
                <td key={mode}>
                  <span className="token-value">
                    <Sample token={token} mode={mode} />
                    <span>{token.resolved[mode]!.length > 60 ? `${token.resolved[mode]!.slice(0, 57)}…` : token.resolved[mode]}</span>
                  </span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Wide>
  );
}

const HUES = ["gray", "aqua", "blue", "green", "yellow", "red", "purple"];
export function Palette() {
  return (
    <div className="palette">
      {(["light", "dark"] as const).map((mode) => (
        <div key={mode} data-mode={mode}>
          <p>{mode === "light" ? "Light" : "Dark"}</p>
          {HUES.map((hue) => (
            <div key={hue} className="palette-row">
              <span>{hue}</span>
              {TOKENS.filter((token) => token.id.startsWith(`color.palette.${hue}-`) && !token.id.endsWith("-00")).map((token) => (
                <i key={token.id} title={`${token.id} ${token.resolved[mode]}`} style={{ background: token.resolved[mode] }} />
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
