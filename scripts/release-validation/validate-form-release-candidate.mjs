import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const repositoryRoot = path.resolve(scriptDirectory, "../..");
const formManifestPath = path.join(repositoryRoot, "packages/form/package.json");
const formReadmePath = path.join(repositoryRoot, "packages/form/README.md");
const formChangelogPath = path.join(repositoryRoot, "packages/form/CHANGELOG.md");
const readinessPath = path.join(repositoryRoot, "docs/release/FORM_PUBLICATION_READINESS.md");
const workflowsDirectory = path.join(repositoryRoot, ".github/workflows");

const formManifest = JSON.parse(await readFile(formManifestPath, "utf8"));
const formReadme = await readFile(formReadmePath, "utf8");
const formChangelog = await readFile(formChangelogPath, "utf8");
const readiness = await readFile(readinessPath, "utf8");
const workflowNames = await import("node:fs/promises").then((fs) => fs.readdir(workflowsDirectory));

assert.equal(formManifest.name, "@vii-labs/form");
assert.equal(formManifest.version, "0.1.0-experimental.2");
assert.notEqual(formManifest.private, true);
assert.deepEqual(formManifest.publishConfig, { access: "public", tag: "next" });
assert.equal(formManifest.peerDependencies?.["@vii-labs/core"], ">=0.1.0-experimental.3");
assert.deepEqual(formManifest.files, ["CHANGELOG.md", "dist", "README.md", "package.json"]);
assert.match(formChangelog, /## 0\.1\.0-experimental\.2/);
assert.match(formReadme, /pnpm add @vii-labs\/form@next @vii-labs\/core@next/);
assert.match(formReadme, /@vii-labs\/core` \(`>=0\.1\.0-experimental\.3`\)/);
assert.match(readiness, /form-v0\.1\.0-experimental\.2/);
assert.match(readiness, /pnpm --filter @vii-labs\/form pack --pack-destination \.\/artifacts/);
assert.match(
  readiness,
  /npm publish \.\/artifacts\/vii-labs-form-0\.1\.0-experimental\.2\.tgz --access public --tag next/,
);
assert.equal(
  workflowNames.some((name) => name.includes("form") && name.includes("publish")),
  false,
  "Form publish workflow must not be added before the package exists",
);

const readmeWithoutExamples = formReadme.replace(/```[\s\S]*?```/g, "").replace(/`[^`]+`/g, "");
for (const forbiddenReadmeFragment of [
  "unpublished",
  "private",
  "on this branch",
  "this branch",
  "not published",
  "release candidate",
  "preview candidate",
  "](../",
]) {
  assert.equal(
    readmeWithoutExamples.toLowerCase().includes(forbiddenReadmeFragment),
    false,
    `Form README must not contain: ${forbiddenReadmeFragment}`,
  );
}

console.log("Form experimental release candidate configuration validated.");
