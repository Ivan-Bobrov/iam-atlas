#!/usr/bin/env node

import { readFileSync, writeFileSync } from "node:fs";

const allowedPlaceholders = new Set([
  "IMAGE_BY_DIGEST",
  "IMAGE_TAG",
  "PLATFORMS",
  "RELEASE_COMMIT",
  "RELEASE_DESCRIPTION",
  "RELEASE_MATURITY",
  "SEMVER",
  "TAG_NAME",
]);

const [templatePath, outputPath] = process.argv.slice(2);

if (!templatePath || !outputPath) {
  console.error("Usage: node scripts/release/render-release-notes.mjs <template> <output>");
  process.exit(1);
}

const template = readFileSync(templatePath, "utf8");
const placeholders = [...template.matchAll(/{{([A-Z0-9_]+)}}/g)].map((match) => match[1]);
const uniquePlaceholders = [...new Set(placeholders)];

for (const placeholder of uniquePlaceholders) {
  if (!allowedPlaceholders.has(placeholder)) {
    console.error(`Unsupported release-note placeholder: ${placeholder}`);
    process.exit(1);
  }

  if (!process.env[placeholder]) {
    console.error(`Missing release-note value for placeholder: ${placeholder}`);
    process.exit(1);
  }
}

let rendered = template;

for (const placeholder of uniquePlaceholders) {
  rendered = rendered.replaceAll(`{{${placeholder}}}`, process.env[placeholder]);
}

const unresolvedPlaceholder = rendered.match(/{{[A-Z0-9_]+}}/);

if (unresolvedPlaceholder) {
  console.error(`Unresolved release-note placeholder: ${unresolvedPlaceholder[0]}`);
  process.exit(1);
}

writeFileSync(outputPath, rendered);
