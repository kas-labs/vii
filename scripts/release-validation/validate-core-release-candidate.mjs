import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SETUP_NODE_PLACEHOLDER = "XXXXX-XXXXX-XXXXX-XXXXX";
const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, "../..");
const coreManifestPath = path.join(repositoryRoot, "packages/core/package.json");
const coreReadmePath = path.join(repositoryRoot, "packages/core/README.md");
const coreChangelogPath = path.join(repositoryRoot, "packages/core/CHANGELOG.md");
const publishWorkflowPath = path.join(repositoryRoot, ".github/workflows/publish-core.yml");
const formManifestPath = path.join(repositoryRoot, "packages/form/package.json");

const coreManifest = JSON.parse(await readFile(coreManifestPath, "utf8"));
const formManifest = JSON.parse(await readFile(formManifestPath, "utf8"));
const coreReadme = await readFile(coreReadmePath, "utf8");
const coreChangelog = await readFile(coreChangelogPath, "utf8");
const publishWorkflow = await readFile(publishWorkflowPath, "utf8");

assert.equal(coreManifest.version, "0.1.0-experimental.3");
assert.equal(coreManifest.private, false);
assert.deepEqual(coreManifest.publishConfig, { access: "public", tag: "next" });
assert.ok(coreManifest.files.includes("CHANGELOG.md"));
assert.match(coreChangelog, /## 0\.1\.0-experimental\.3/);
assert.match(coreChangelog, /ESM is the supported module format/);
assert.match(coreReadme, /pnpm add @vii-labs\/core@next/);
assert.match(
  coreReadme,
  /createDiagnosticsChannel` is available from `@vii-labs\/core@0\.1\.0-experimental\.3`/,
);
for (const forbiddenReadmeFragment of ["on this branch", "not published", "release candidate"]) {
  assert.equal(
    coreReadme.toLowerCase().includes(forbiddenReadmeFragment),
    false,
    `Core README must not contain: ${forbiddenReadmeFragment}`,
  );
}
assert.notEqual(formManifest.private, true);
assert.equal(formManifest.version, "0.1.0-experimental.2");
assert.equal(formManifest.peerDependencies?.["@vii-labs/core"], ">=0.1.0-experimental.3");

for (const requiredFragment of [
  "workflow_dispatch:",
  "environment: npm-publish",
  "refs/tags/v0.1.0-experimental.3",
  "publish-v0.1.0-experimental.3",
  "id-token: write",
  "Fail if the tag commit is not on main",
  "git merge-base --is-ancestor HEAD origin/main",
  "node-version: 22.23.4",
  "npm@11.15.0",
  "Reject token authentication",
  "pnpm validate",
  "pnpm audit --prod --json",
  "npm stage publish",
  "--tag next",
  "--provenance",
]) {
  assert.ok(
    publishWorkflow.includes(requiredFragment),
    `missing workflow fragment: ${requiredFragment}`,
  );
}

for (const forbiddenFragment of [
  "secrets.NPM_TOKEN",
  "secrets.NODE_AUTH_TOKEN",
  "NODE_AUTH_TOKEN: ${{",
  "NPM_TOKEN: ${{",
  "0.1.0-experimental.2",
  "npm publish ",
  "--tag latest",
]) {
  assert.equal(
    publishWorkflow.includes(forbiddenFragment),
    false,
    `forbidden workflow fragment: ${forbiddenFragment}`,
  );
}

const nodeVersionMatch = publishWorkflow.match(/node-version:\s*([0-9]+\.[0-9]+\.[0-9]+)/);
assert.ok(nodeVersionMatch, "workflow must pin an exact Node version");
assert.ok(
  compareSemver(nodeVersionMatch[1], "22.23.4") >= 0,
  `Node ${nodeVersionMatch[1]} is below 22.23.4`,
);

const npmVersionMatch = publishWorkflow.match(/npm@([0-9]+\.[0-9]+\.[0-9]+)/);
assert.ok(npmVersionMatch, "workflow must pin an exact npm version");
assert.ok(
  compareSemver(npmVersionMatch[1], "11.5.1") >= 0,
  `npm ${npmVersionMatch[1]} is below 11.5.1`,
);

const tokenGuardScript = extractTokenGuardScript(publishWorkflow);
assertTokenGuard(tokenGuardScript, {}, 0, "unset token environment");
assertTokenGuard(
  tokenGuardScript,
  { NODE_AUTH_TOKEN: SETUP_NODE_PLACEHOLDER },
  0,
  "setup-node placeholder NODE_AUTH_TOKEN",
);
assertTokenGuard(
  tokenGuardScript,
  { NODE_AUTH_TOKEN: "npm_realLookingTokenValue0001" },
  1,
  "real-looking NODE_AUTH_TOKEN",
);
assertTokenGuard(tokenGuardScript, { NPM_TOKEN: "npm_anyTokenValue0001" }, 1, "NPM_TOKEN");
assertTokenGuard(
  tokenGuardScript,
  { NODE_AUTH_TOKEN: SETUP_NODE_PLACEHOLDER, NPM_TOKEN: "npm_anyTokenValue0001" },
  1,
  "placeholder NODE_AUTH_TOKEN with NPM_TOKEN",
);

console.log("Core experimental release candidate configuration validated.");

function compareSemver(left, right) {
  const leftParts = left.split(".").map(Number);
  const rightParts = right.split(".").map(Number);
  for (let index = 0; index < 3; index += 1) {
    if (leftParts[index] !== rightParts[index]) {
      return leftParts[index] - rightParts[index];
    }
  }
  return 0;
}

function extractTokenGuardScript(workflow) {
  const match = workflow.match(
    /- name: Reject token authentication\n\s+run: \|\n((?:[ ]{10}.*\n)+)/,
  );
  assert.ok(match, "workflow must contain the Reject token authentication shell script");
  return match[1]
    .split("\n")
    .map((line) => line.replace(/^ {10}/, ""))
    .join("\n")
    .trim();
}

function assertTokenGuard(script, extraEnv, expectedStatus, label) {
  const env = { ...process.env };
  delete env.NODE_AUTH_TOKEN;
  delete env.NPM_TOKEN;
  Object.assign(env, extraEnv);
  const result = spawnSync("bash", ["-c", script], {
    encoding: "utf8",
    env,
  });
  assert.equal(
    result.status,
    expectedStatus,
    `${label}: expected exit ${expectedStatus}, got ${result.status}; stderr=${result.stderr}`,
  );
}
