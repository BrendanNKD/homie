import bcrypt from "bcryptjs";

export type RawCredentials = {
  username?: unknown;
  password?: unknown;
};

export type CredentialConfig = {
  username: string;
  passwordHash: string;
};

let dummyHashPromise: Promise<string> | undefined;

function dummyHash() {
  dummyHashPromise ??= bcrypt.hash("invalid-credential-sentinel", 12);
  return dummyHashPromise;
}

export async function verifyCredentials(credentials: RawCredentials, config: CredentialConfig) {
  const suppliedUsername = typeof credentials.username === "string"
    ? credentials.username.trim().toLowerCase().slice(0, 80)
    : "";
  const suppliedPassword = typeof credentials.password === "string"
    ? credentials.password.slice(0, 256)
    : "";
  const configuredUsername = config.username.trim().toLowerCase();
  const validHash = /^\$2[aby]\$\d{2}\$/.test(config.passwordHash);
  const usableHash = validHash ? config.passwordHash : await dummyHash();
  const passwordMatches = await bcrypt.compare(suppliedPassword, usableHash);
  const usernameMatches = suppliedUsername.length > 0 && suppliedUsername === configuredUsername;

  return passwordMatches && usernameMatches && validHash
    ? { id: "owner", name: configuredUsername }
    : null;
}
