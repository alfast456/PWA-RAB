import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();

describe("FigCraft Code Connect & PWA asset contracts", () => {
  it("resolves every figcraft.connect.json link to an existing source file", () => {
    const manifestPath = path.join(root, "figcraft.connect.json");
    assert.equal(fs.existsSync(manifestPath), true, "figcraft.connect.json must exist");

    const parsed = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
      version: number;
      links: Array<{ component: string; importPath: string; source: string }>;
    };

    assert.equal(parsed.version, 1);
    assert.ok(Array.isArray(parsed.links) && parsed.links.length >= 7);

    for (const link of parsed.links) {
      assert.ok(link.source, `Missing source for ${link.component}`);
      const resolved = path.join(root, link.source);
      assert.equal(
        fs.existsSync(resolved),
        true,
        `Code Connect source not found for ${link.component}: ${link.source}`
      );
      assert.ok(
        link.importPath.startsWith("@/components/"),
        `Unexpected importPath for ${link.component}: ${link.importPath}`
      );
    }
  });

  it("keeps manifest.json aligned with Holistic Craft tokens and existing icon/offline files", () => {
    const manifestPath = path.join(root, "public", "manifest.json");
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8")) as {
      display: string;
      background_color: string;
      theme_color: string;
      icons: Array<{ src: string; purpose?: string }>;
    };

    assert.equal(manifest.display, "standalone");
    assert.equal(manifest.background_color, "#FCF9F7");
    assert.equal(manifest.theme_color, "#FCF9F7");
    assert.ok(manifest.icons.length >= 2);

    for (const icon of manifest.icons) {
      const iconPath = path.join(root, "public", icon.src.replace(/^\//, ""));
      assert.equal(fs.existsSync(iconPath), true, `Missing PWA icon: ${icon.src}`);
      assert.notEqual(
        icon.purpose,
        "any maskable",
        "Split icon purpose into separate 'any' and 'maskable' entries"
      );
    }

    assert.equal(fs.existsSync(path.join(root, "public", "offline.html")), true);
    assert.equal(fs.existsSync(path.join(root, "public", "sw.js")), true);
    assert.equal(
      fs.existsSync(path.join(root, "public", "images", "pwa-rab-diorama.png")),
      true
    );
  });
});
