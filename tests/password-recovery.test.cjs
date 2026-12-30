const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const app = new vm.Script(readFileSync(join(__dirname, "../app.js"), "utf8"));
const user = { id: "reset-user", email: "reset@example.test" };
const verified = { data: { session: { user } }, error: null };
const link = "#access_token=access&refresh_token=refresh&type=recovery";

// Run the real startup and event handlers with no network or project data.
async function openPage(suffix, overrides = {}) {
  const elements = new Map();
  function element(selector) {
    if (!elements.has(selector)) elements.set(selector, {
      hidden: ["#appShell", "#authGate", "#passwordResetForm", "#recoveryLinkPanel", "#requestNewLink"].includes(selector),
      dataset: {}, value: "", textContent: "",
      querySelector: (child) => element(selector + " " + child),
      addEventListener(event, handler) { this[event] = () => handler({ preventDefault() {} }); },
      focus() {}, reset() {}, reportValidity: () => true,
    });
    return elements.get(selector);
  }
  const location = new URL("https://www.neearthprojectmanagement.com/" + suffix);
  location.reload = () => { location.reloaded = true; };
  const body = { classList: { toggle() {} } };
  const auth = { getSession: async () => ({ data: { session: null } }), ...overrides };
  await app.runInNewContext({
    URLSearchParams, location, setTimeout, clearTimeout,
    history: { replaceState(_, __, path) { location.href = new URL(path, location); } },
    document: { body, querySelector: element, querySelectorAll: () => [] },
    window: {
      EQUIPMENT_TRACKING_SUPABASE: { url: "https://auth.example.test", anonKey: "test" },
      supabase: { createClient() {
        // The browser SDK can clear URL parameters during initialization.
        if (!suffix.includes("type=signup")) assert.equal(location.search + location.hash, "");
        return { auth };
      } },
    },
  });
  assert.equal(body.innerHTML, undefined, body.innerHTML);
  assert.equal(element("#authGate").hidden, false);
  assert.equal(element("#appShell").hidden, true);
  return element;
}

test("a valid emailed link opens only Set New Password and submits matching passwords", async () => {
  const updates = [];
  const el = await openPage(link, {
    setSession: async ({ access_token, refresh_token }) => {
      assert.equal(access_token, "access");
      assert.equal(refresh_token, "refresh");
      return verified;
    },
    getSession: async () => verified,
    updateUser: async ({ password }) => { updates.push(password); return { error: null }; },
  });
  assert.equal(el("#authForm").hidden, true);
  assert.equal(el("#passwordResetForm").hidden, false);
  assert.equal(el("#passwordResetAccount").textContent, user.email);
  el("#newPasswordInput").value = "example-password";
  await el("#passwordResetForm").submit();
  assert.match(el("#passwordResetMessage").textContent, /do not match/);
  assert.deepEqual(updates, []);
  el("#confirmNewPasswordInput").value = "example-password";
  await el("#passwordResetForm").submit();
  assert.deepEqual(updates, ["example-password"]);
  assert.match(el("#passwordResetMessage").textContent, /updated/);
});

test("expired, incomplete and rejected links never use a saved session", async () => {
  for (const suffix of ["#error=access_denied&error_code=otp_expired", "?type=recovery", link]) {
    let sent;
    const el = await openPage(suffix, {
      getSession: async () => verified,
      setSession: async () => ({ data: { session: null }, error: { status: 400 } }),
      resetPasswordForEmail: async (email, options) => { sent = [email, options.redirectTo]; return {}; },
    });
    assert.equal(el("#recoveryLinkPanel").hidden, false);
    assert.equal(el("#authForm").hidden, true);
    assert.equal(el("#passwordResetForm").hidden, true);
    assert.equal(el("#requestNewLink").hidden, false);
    el("#recoveryEmail").value = user.email;
    await el("#requestNewLink").submit();
    assert.deepEqual(sent, [user.email, "https://www.neearthprojectmanagement.com/?type=recovery"]);
    el("#recoveryBack").click();
    assert.equal(el("#authForm").hidden, false);
  }
});

test("a changed session cannot update the wrong account", async () => {
  let updated = false;
  const el = await openPage("?type=recovery&code=example", {
    exchangeCodeForSession: async () => verified,
    getSession: async () => ({ data: { session: { user: { id: "other" } } } }),
    updateUser: async () => { updated = true; },
  });
  assert.equal(el("#passwordResetForm").hidden, false);
  await el("#passwordResetForm").submit();
  assert.equal(updated, false);
  assert.equal(el("#requestNewLink").hidden, false);
});

test("a direct token hash link waits for a human click before verification", async () => {
  let calls = 0;
  const el = await openPage("#type=recovery&token_hash=example", {
    verifyOtp: async ({ type, token_hash }) => {
      assert.equal(type, "recovery");
      assert.equal(token_hash, "example");
      calls++;
      return verified;
    },
  });
  assert.equal(calls, 0);
  el("#verifyRecoveryLink").onclick();
  await new Promise(setImmediate);
  assert.equal(calls, 1);
  assert.equal(el("#passwordResetForm").hidden, false);
});

test("regular visits and signup links do not open password recovery", async () => {
  for (const suffix of ["", "#access_token=access&refresh_token=refresh&type=signup"]) {
    const el = await openPage(suffix);
    assert.equal(el("#authForm").hidden, false);
    assert.equal(el("#passwordResetForm").hidden, true);
    assert.equal(el("#recoveryLinkPanel").hidden, true);
  }
});

test("cancel signs out only the local recovery session", async () => {
  let scope;
  const el = await openPage(link, {
    setSession: async () => verified,
    getSession: async () => verified,
    signOut: async (options) => { scope = options.scope; return { error: null }; },
  });
  await el("#passwordResetCancelButton").click();
  assert.equal(scope, "local");
  assert.equal(el("#passwordResetForm").hidden, true);
  assert.equal(el("#authForm").hidden, false);
  assert.match(el("#authMessage").textContent, /canceled/);
});

test("Forgot Password needs only an email and explains rate limits", async () => {
  let request;
  const el = await openPage("", {
    resetPasswordForEmail: async (email, options) => {
      request = [email, options.redirectTo];
      return { error: { status: 429 } };
    },
  });
  el("#authEmail").value = user.email;
  el("#forgotPasswordButton").click();
  await new Promise(setImmediate);
  assert.deepEqual(request, [user.email, "https://www.neearthprojectmanagement.com/?type=recovery"]);
  assert.match(el("#authMessage").textContent, /Wait/);
  assert.equal(el("#forgotPasswordButton").disabled, false);
});
