import { expect, it } from "vite-plus/test";
import { check, compile } from "../../src";

const getModel = (target: string) =>
  compile({
    fileName: "/app/model.ts",
    source: 'import { limit } from "./query.sql"; export const fits = () => limit === 2;',
    files: new Map([
      ["/generated/query.ts", 'export { limit } from "./limit.ts";'],
      ["/generated/limit.ts", "export const limit = 2;"],
      ["/generated/other.ts", "export const limit = 3;"],
    ]),
    resolveModule: (specifier, importer) =>
      importer === "/app/model.ts" && specifier === "./query.sql" ? target : undefined,
  });

it("checks a generated SQL module and resolves its imports normally", async () => {
  expect((await check(await getModel("/generated/query.ts"))).status).toBe("success");
});

it("checks the module chosen for each compilation", async () => {
  expect((await check(await getModel("/generated/other.ts"))).status).toBe("invariant-violation");
});

it("rejects a missing generated module", async () => {
  await expect(getModel("/missing.ts")).rejects.toThrow("/missing.ts");
});
