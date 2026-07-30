import assert from "node:assert/strict";
import test from "node:test";
import bcrypt from "bcryptjs";
import { verifyCredentials } from "../../src/lib/auth/credentials";

test("configured credentials authenticate without exposing the password", async () => {
  const passwordHash = await bcrypt.hash("test-only-password", 4);
  const user = await verifyCredentials(
    { username: "  Brendan ", password: "test-only-password" },
    { username: "brendan", passwordHash },
  );
  assert.deepEqual(user, { id: "owner", name: "brendan" });
});

test("invalid username and password return the same null result", async () => {
  const passwordHash = await bcrypt.hash("test-only-password", 4);
  const config = { username: "brendan", passwordHash };
  assert.equal(await verifyCredentials({ username: "someone", password: "test-only-password" }, config), null);
  assert.equal(await verifyCredentials({ username: "brendan", password: "incorrect" }, config), null);
  assert.equal(await verifyCredentials({ username: "", password: "" }, config), null);
});
