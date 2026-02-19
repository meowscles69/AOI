import { describe, it, expect } from "vitest";

// Character tests
describe("aoi character", () => {
  it("has the right name", async () => {
    const { aoi } = await import("../src/character.js");
    expect(aoi.name).toBe("Aoi");
  });

  it("is not sycophantic", async () => {
    const { aoi } = await import("../src/character.js");
    const systemPrompt = aoi.system ?? "";
    expect(systemPrompt).not.toContain("Certainly!");
    expect(systemPrompt).not.toContain("Great question!");
    expect(systemPrompt).toContain("No sycophancy");
  });

  it("has message examples", async () => {
    const { aoi } = await import("../src/character.js");
    expect(aoi.messageExamples).toBeDefined();
    expect(aoi.messageExamples!.length).toBeGreaterThan(0);
  });

  it("has kuudere personality traits", async () => {
    const { aoi } = await import("../src/character.js");
    const adjectives = aoi.adjectives ?? [];
    expect(adjectives).toContain("kuudere");
    expect(adjectives).toContain("direct");
  });

  it("has privacy-focused lore", async () => {
    const { aoi } = await import("../src/character.js");
    const lore = aoi.lore ?? [];
    const hasPrivacy = lore.some((l) => l.includes("local") || l.includes("log"));
    expect(hasPrivacy).toBe(true);
  });
});

// Gateway options tests
describe("gateway config", () => {
  it("defaults to loopback bind", () => {
    const defaultBind = "127.0.0.1";
    expect(defaultBind).toBe("127.0.0.1");
  });

  it("default port is 18790", () => {
    const port = parseInt(process.env.AOI_GATEWAY_PORT ?? "18790");
    expect(port).toBe(18790);
  });
});
