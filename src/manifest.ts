import fs from "node:fs/promises";
import path from "node:path";
import { PlatformKey } from "./platform";

export interface DownloadEntry {
  url: string;
  sha256?: string;
  archiveType?: "tar" | "zip" | "7z" | "deb" | "dmg" | "exe" | "msi" | "pkg";
  rootPath?: string;
  binPath?: string;
}

export interface ReleaseManifest {
  latest: string;
  aliases?: Record<string, string>;
  versions: Record<string, Partial<Record<PlatformKey, DownloadEntry>>>;
}

export async function readJsonFromFileOrUrl<T>(source: string): Promise<T> {
  if (/^https?:\/\//i.test(source)) {
    const response = await fetch(source, {
      headers: {
        "user-agent": "baltamatica-actions"
      }
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch ${source}: ${response.status} ${response.statusText}`);
    }
    return (await response.json()) as T;
  }

  const resolvedPath = path.resolve(source);
  const content = await fs.readFile(resolvedPath, "utf8");
  return JSON.parse(content) as T;
}

export function resolveVersion(requestedVersion: string, manifest: ReleaseManifest): string {
  const requested = requestedVersion.trim() || "latest";
  if (requested === "latest") {
    return manifest.latest;
  }

  const alias = manifest.aliases?.[requested];
  if (alias) {
    return alias;
  }

  return requested;
}

export function getDownloadEntry(
  manifest: ReleaseManifest,
  version: string,
  platform: PlatformKey
): DownloadEntry {
  const resolvedVersion = resolveVersion(version, manifest);
  const versionMap = manifest.versions[resolvedVersion];
  if (!versionMap) {
    const available = Object.keys(manifest.versions).sort().join(", ");
    throw new Error(
      `Baltamatica version ${resolvedVersion} is not listed in the manifest. Available versions: ${available}`
    );
  }

  const entry = versionMap[platform];
  if (!entry) {
    const availablePlatforms = Object.keys(versionMap).sort().join(", ");
    throw new Error(
      `Baltamatica ${resolvedVersion} is not available for ${platform}. Available platforms: ${availablePlatforms}`
    );
  }

  return entry;
}
