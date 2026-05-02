import path from "node:path";
import * as exec from "@actions/exec";
import * as io from "@actions/io";
import stringArgv from "string-argv";
import { emptyToUndefined } from "./inputs";

export interface BaltamaticaCommandInputs {
  command?: string;
  script?: string;
  project?: string;
  workingDirectory?: string;
  startupOptions?: string;
}

export interface RunResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

export function validateCommandInputs(inputs: BaltamaticaCommandInputs): void {
  const command = emptyToUndefined(inputs.command);
  const script = emptyToUndefined(inputs.script);

  if (command && script) {
    throw new Error("Inputs 'command' and 'script' are mutually exclusive. Provide only one.");
  }
  if (!command && !script) {
    throw new Error("Provide one of the inputs 'command' or 'script'.");
  }
}

export function parseStartupOptions(startupOptions?: string): string[] {
  const value = startupOptions?.trim();
  return value ? stringArgv(value) : [];
}

export function buildBaltamaticaArgs(inputs: BaltamaticaCommandInputs): string[] {
  validateCommandInputs(inputs);

  const args = parseStartupOptions(inputs.startupOptions);
  if (inputs.script?.trim()) {
    args.push("-m", inputs.script.trim());
  } else if (inputs.command?.trim()) {
    args.push("-s", inputs.command.trim());
  }

  return args;
}

export async function findBaltamaticaExecutable(): Promise<string> {
  return await io.which("baltamatica", true);
}

export async function runBaltamatica(
  executable: string,
  args: string[],
  workingDirectory: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<RunResult> {
  let stdout = "";
  let stderr = "";
  const sanitizedEnv = Object.fromEntries(
    Object.entries(env).filter((entry): entry is [string, string] => entry[1] !== undefined)
  );

  const exitCode = await exec.exec(executable, args, {
    cwd: path.resolve(workingDirectory),
    env: sanitizedEnv,
    ignoreReturnCode: true,
    listeners: {
      stdout: (data) => {
        stdout += data.toString();
      },
      stderr: (data) => {
        stderr += data.toString();
      }
    }
  });

  return { exitCode, stdout, stderr };
}
