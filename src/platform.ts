export type OperatingSystem = "linux" | "macos" | "windows";
export type CpuArchitecture = "x64" | "arm64";
export type PlatformKey =
  | "linux-x64"
  | "linux-arm64"
  | "macos-x64"
  | "macos-arm64"
  | "windows-x64"
  | "windows-arm64";

export interface PlatformInfo {
  os: OperatingSystem;
  arch: CpuArchitecture;
  key: PlatformKey;
  executableExtension: "" | ".exe";
}

export function normalizeOperatingSystem(platform = process.platform): OperatingSystem {
  if (platform === "linux") {
    return "linux";
  }
  if (platform === "darwin") {
    return "macos";
  }
  if (platform === "win32") {
    return "windows";
  }
  throw new Error(`Unsupported operating system: ${platform}`);
}

export function normalizeArchitecture(arch = process.arch): CpuArchitecture {
  if (arch === "x64") {
    return "x64";
  }
  if (arch === "arm64") {
    return "arm64";
  }
  throw new Error(`Unsupported CPU architecture: ${arch}`);
}

export function getPlatformInfo(
  platform = process.platform,
  arch = process.arch
): PlatformInfo {
  const os = normalizeOperatingSystem(platform);
  const cpu = normalizeArchitecture(arch);
  const key = `${os}-${cpu}` as PlatformKey;
  return {
    os,
    arch: cpu,
    key,
    executableExtension: os === "windows" ? ".exe" : ""
  };
}

export function isWindows(platform = process.platform): boolean {
  return normalizeOperatingSystem(platform) === "windows";
}
