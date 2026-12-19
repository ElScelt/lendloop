// Demo data so a reviewer sees a full board at once: `npx convex run seed:demo`.
// Internal only (the browser can't call it), and it does nothing if tools already exist.
import { internalMutation } from "./_generated/server";
import type { ToolInput } from "./model/validators";

const DEMO_TOOLS: Record<string, ToolInput[]> = {
  Mari: [
    {
      name: "Cordless drill",
      category: "Power tools",
      condition: "Good",
      description: "18V with two batteries, a charger and a small bit set.",
    },
    {
      name: "Tile cutter",
      category: "Hand tools",
      condition: "Well used",
      description: "Manual, cuts tiles up to 60 cm.",
    },
  ],
  Jaan: [
    {
      name: "Extension ladder, 6 m",
      category: "Ladders",
      condition: "Fair",
      description: "Aluminium, two sections. Heavy, so bring a friend.",
    },
    {
      name: "Pressure washer",
      category: "Cleaning",
      condition: "Good",
      description: "Comes with a patio cleaner attachment.",
    },
  ],
  Kati: [
    {
      name: "Hedge trimmer",
      category: "Garden",
      condition: "Like new",
      description: "Electric, 60 cm blade, with a blade cover.",
    },
    {
      name: "Camping stove",
      category: "Outdoor & camping",
      condition: "Good",
      description: "Two burners. Gas not included.",
    },
  ],
};

export const demo = internalMutation({
  args: {},
  handler: async (ctx) => {
    if ((await ctx.db.query("tools").first()) !== null) return "skipped";
    for (const [name, tools] of Object.entries(DEMO_TOOLS)) {
      // Demo neighbors have a token no real sign-in can produce, so nobody can sign in as them.
      const ownerId = await ctx.db.insert("users", {
        tokenIdentifier: `demo|${name.toLowerCase()}`,
        name,
        role: "user",
        isTrustedLender: name === "Mari",
      });
      for (const tool of tools) await ctx.db.insert("tools", { ownerId, ...tool });
    }
    return "added";
  },
});
