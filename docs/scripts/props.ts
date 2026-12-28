import path from "node:path";
import ts from "ts-api";

export interface Prop {
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description?: string;
  /** Declared by Base UI and passed on. */
  base?: boolean;
  /** From Base UI, and needed often enough to be shown at once. */
  main?: boolean;
}

/** Props that every Base UI part has. They are explained once, in the introduction. */
const COMMON = new Set(["className", "style", "render", "nativeButton"]);
/** Of our own, only these say nothing that is not said there. */
const OBVIOUS = new Set(["className", "style"]);
const MAIN = new Set(
  "value defaultValue onValueChange checked defaultChecked onCheckedChange open defaultOpen onOpenChange pressed defaultPressed onPressedChange disabled name required multiple min max step".split(" "),
);

/** `x0_5` before `x1` before `x10`, and words as they come. */
const byNumber = (a: string, b: string) => {
  const [x, y] = [a, b].map((each) => Number(/^"?[a-z]+(\d+(?:_\d+)?)/.exec(each)?.[1]?.replace("_", ".") ?? Number.NaN)) as [number, number];
  return Number.isNaN(x) || Number.isNaN(y) ? 0 : x - y;
};

/** Reads the props of every exported `…Props` type of the package. */
export function readProps(packageRoot: string, orders: string[][] = []): Record<string, Prop[]> {
  const entry = path.join(packageRoot, "src/index.ts");
  const config = ts.readConfigFile(path.join(packageRoot, "tsconfig.json"), ts.sys.readFile);
  const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, packageRoot);
  const program = ts.createProgram([entry], { ...options, noEmit: true, types: [] });
  const checker = program.getTypeChecker();
  const module = checker.getSymbolAtLocation(program.getSourceFile(entry)!)!;
  const own = path.join(packageRoot, "src") + path.sep;
  const out: Record<string, Prop[]> = {};

  // The compiler sorts a union as it likes. Written out, `"small" | "medium" | "large"` has an order that means something.
  const literals = (node: ts.Declaration): string | undefined => {
    const type = ts.isPropertySignature(node) ? node.type : undefined;
    if (!type || !ts.isUnionTypeNode(type)) return undefined;
    const parts = type.types.filter((each) => each.kind !== ts.SyntaxKind.UndefinedKeyword);
    return parts.every((each) => ts.isLiteralTypeNode(each)) ? parts.map((each) => each.getText()).join(" | ") : undefined;
  };

  const print = (type: ts.Type, node: ts.Node): string => {
    const flags = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope | ts.TypeFormatFlags.WriteArrowStyleSignature;
    if (type.isUnion() && !type.aliasSymbol) {
      const parts = type.types.filter((each) => !(each.flags & ts.TypeFlags.Undefined));
      if (parts.length && parts.every((each) => each.flags & (ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral)))
{
        const words = parts.map((each) => checker.typeToString(each));
        // The order a recipe has its values in, where they are those of a recipe.
        const order = orders.find((each) => words.every((word) => each.includes(word.replaceAll('"', ""))));
        return words.sort(order ? (a, b) => order.indexOf(a.replaceAll('"', "")) - order.indexOf(b.replaceAll('"', "")) : byNumber).join(" | ");
      }
    }
    // `multiple?: Multiple`, which tells the other props what to be, is `true` or `false` for whoever writes it.
    const plain = checker.getNonNullableType(type);
    if (plain.flags & (ts.TypeFlags.TypeVariable | ts.TypeFlags.Intersection) && /^(boolean|boolean \| undefined)$/.test(checker.typeToString(checker.getBaseConstraintOfType(plain) ?? plain))) return "boolean";
    return checker
      .typeToString(checker.getNonNullableType(type) === type ? type : removeUndefined(type), node, flags)
      .replace(/import\("[^"]+"\)\./g, "")
      .replace(/React\.|React_\d+\./g, "")
      .replace(/ \| undefined$/, "");
  };
  // Keeps `null`, which means something, and drops `undefined`, which only means "left out".
  const removeUndefined = (type: ts.Type): ts.Type => {
    if (!type.isUnion()) return type;
    const text = type.types.filter((each) => !(each.flags & ts.TypeFlags.Undefined));
    return text.length === type.types.length || type.types.some((each) => each.flags & ts.TypeFlags.Null) ? type : checker.getNonNullableType(type);
  };

  for (const symbol of checker.getExportsOfModule(module)) {
    const name = symbol.getName();
    if (!/(Props|Options)$/.test(name)) continue;
    const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
    const type = checker.getDeclaredTypeOfSymbol(target);
    const list: Prop[] = [];
    for (const prop of checker.getPropertiesOfType(type)) {
      const declarations = prop.getDeclarations() ?? [];
      const node = declarations.find((each) => each.getSourceFile().fileName.startsWith(own)) ?? declarations[0];
      if (!node) continue;
      const file = node.getSourceFile().fileName;
      const mine = file.startsWith(own);
      const base = file.includes("@base-ui");
      if (!mine && !base) continue;
      if (base ? COMMON.has(prop.getName()) : OBVIOUS.has(prop.getName())) continue;
      const tags = prop.getJsDocTags(checker);
      if (tags.some((tag) => tag.name === "ignore" || tag.name === "deprecated")) continue;
      const fallback = tags.find((tag) => tag.name === "default")?.text?.map((part) => part.text).join("").trim();
      list.push({
        name: prop.getName(),
        // `false` for one of the props and `true` for the other: together a boolean.
        type: declarations.length > 1 && /^(true|false)$/.test(literals(node) ?? "") ? "boolean" : literals(node) ?? print(checker.getTypeOfSymbolAtLocation(prop, node), node),
        required: !(prop.flags & ts.SymbolFlags.Optional),
        ...(fallback ? { default: fallback } : {}),
        description: ts.displayPartsToString(prop.getDocumentationComment(checker)).trim(),
        ...(base ? { base: true } : {}),
        ...(base && MAIN.has(prop.getName()) ? { main: true } : {}),
      });
    }
    // What is ours first, in the order it is written.
    out[name] = [...list.filter((prop) => !prop.base), ...list.filter((prop) => prop.base)];
  }
  return out;
}
