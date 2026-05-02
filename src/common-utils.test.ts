import { describe, expect, it } from "vitest";
import {
  buildBaltamaticaArgs,
  getDownloadEntry,
  getPlatformInfo,
  parseBoolean,
  parseStartupOptions,
  ReleaseManifest,
  resolveVersion
} from "./index";

describe("platform detection", () => {
  it("maps Node platform and architecture to manifest keys", () => {
    expect(getPlatformInfo("linux", "x64").key).toBe("linux-x64");
    expect(getPlatformInfo("darwin", "arm64").key).toBe("macos-arm64");
    expect(getPlatformInfo("win32", "x64").key).toBe("windows-x64");
  });
});

describe("input parsing", () => {
  it("parses boolean inputs", () => {
    expect(parseBoolean("true")).toBe(true);
    expect(parseBoolean("0")).toBe(false);
    expect(() => parseBoolean("maybe")).toThrow(/boolean/);
  });

  it("splits startup options using shell-like quoting", () => {
    expect(parseStartupOptions('--flag "two words"')).toEqual(["--flag", "two words"]);
  });
});

describe("manifest resolution", () => {
  const manifest: ReleaseManifest = {
    latest: "1.2.0",
    aliases: { nightly: "1.3.0-nightly" },
    versions: {
      "1.2.0": {
        "linux-x64": { url: "https://example.test/linux.tgz" }
      },
      "1.3.0-nightly": {
        "linux-x64": { url: "https://example.test/nightly.tgz" }
      }
    }
  };

  it("resolves latest and aliases", () => {
    expect(resolveVersion("latest", manifest)).toBe("1.2.0");
    expect(resolveVersion("nightly", manifest)).toBe("1.3.0-nightly");
  });

  it("selects a platform entry", () => {
    expect(getDownloadEntry(manifest, "latest", "linux-x64").url).toContain("linux");
  });
});

describe("Baltamatica arguments", () => {
  it("builds native command arguments", () => {
    expect(buildBaltamaticaArgs({ command: "disp('hi')", startupOptions: "-nodesktop" })).toEqual([
      "-nodesktop",
      "-s",
      "disp('hi')"
    ]);
  });

  it("builds script arguments", () => {
    expect(buildBaltamaticaArgs({ script: "ci/check.m" })).toEqual(["-m", "ci/check.m"]);
  });

  it("rejects command and script together", () => {
    expect(() => buildBaltamaticaArgs({ command: "version", script: "ci/check.m" })).toThrow(/mutually exclusive/);
  });
});
