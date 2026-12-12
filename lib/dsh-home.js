import os from 'node:os';
import path from 'node:path';

/** Resolves the DSH data root so profiles and the test contour stay apart (#122). */
export function dshHome() {
  const fromEnv = process.env.DSH_HOME;
  if (fromEnv && String(fromEnv).trim()) return path.resolve(String(fromEnv).trim());
  return path.join(os.homedir(), '.dsh');
}

export function dshPath(...parts) {
  return path.join(dshHome(), ...parts);
}
