import crypto from "node:crypto";
import fs from "node:fs";
import fsPromises from "node:fs/promises";
import path from "node:path";
import * as toolCache from "@actions/tool-cache";
import { DownloadEntry } from "./manifest";

export async function sha256File(filePath: string): Promise<string> {
  return await new Promise((resolve, reject) => {
    const hash = crypto.createHash("sha256");
    const stream = fs.createReadStream(filePath);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("error", reject);
    stream.on("end", () => resolve(hash.digest("hex")));
  });
}

export async function verifySha256(filePath: string, expectedSha256?: string): Promise<void> {
  if (!expectedSha256) {
    return;
  }

  const actualSha256 = await sha256File(filePath);
  if (actualSha256.toLowerCase() !== expectedSha256.toLowerCase()) {
    throw new Error(
      `SHA-256 verification failed for ${filePath}. Expected ${expectedSha256}, received ${actualSha256}.`
    );
  }
}

export function inferArchiveType(url: string, explicitType?: DownloadEntry["archiveType"]): NonNullable<DownloadEntry["archiveType"]> {
  if (explicitType) {
    return explicitType;
  }

  const lower = url.toLowerCase();
  if (lower.endsWith(".tar.gz") || lower.endsWith(".tgz") || lower.endsWith(".tar")) {
    return "tar";
  }
  if (lower.endsWith(".zip")) {
    return "zip";
  }
  if (lower.endsWith(".7z")) {
    return "7z";
  }
  if (lower.endsWith(".deb")) {
    return "deb";
  }
  if (lower.endsWith(".pkg")) {
    return "pkg";
  }
  if (lower.endsWith(".dmg")) {
    return "dmg";
  }
  if (lower.endsWith(".msi")) {
    return "msi";
  }
  if (lower.endsWith(".exe")) {
    return "exe";
  }

  return "tar";
}

export async function downloadAndVerify(entry: DownloadEntry): Promise<string> {
  const downloadedPath = await toolCache.downloadTool(entry.url);
  await verifySha256(downloadedPath, entry.sha256);
  return downloadedPath;
}

export async function extractArchive(archivePath: string, destination: string, archiveType: NonNullable<DownloadEntry["archiveType"]>): Promise<string> {
  await fsPromises.mkdir(destination, { recursive: true });

  if (archiveType === "tar") {
    return await toolCache.extractTar(archivePath, destination);
  }
  if (archiveType === "zip") {
    return await toolCache.extractZip(archivePath, destination);
  }
  if (archiveType === "7z") {
    return await toolCache.extract7z(archivePath, destination);
  }

  throw new Error(
    `Archive type ${archiveType} requires a native installer and cannot be extracted directly. Use a tar, tgz, zip, or 7z package for direct extraction.`
  );
}

export function resolveInstalledRoot(extractedRoot: string, rootPath?: string): string {
  return rootPath ? path.resolve(extractedRoot, rootPath) : extractedRoot;
}

export function resolveBinPath(installedRoot: string, binPath?: string): string {
  return path.resolve(installedRoot, binPath ?? "bin");
}
