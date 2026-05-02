export const LICENSE_ENV_NAME = "BALTAMATICA_LICENSE_TOKEN";

export function getLicenseToken(env: NodeJS.ProcessEnv = process.env): string | undefined {
  const token = env[LICENSE_ENV_NAME]?.trim();
  return token || undefined;
}

export function withLicenseEnvironment(env: NodeJS.ProcessEnv = process.env): NodeJS.ProcessEnv {
  return { ...env };
}
