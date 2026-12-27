#!/usr/bin/env node
/**
 * Keep iOS MARKETING_VERSION / CURRENT_PROJECT_VERSION aligned with package.json
 * (and optional CI overrides).
 *
 * Usage:
 *   node scripts/sync-ios-version.mjs
 *   node scripts/sync-ios-version.mjs --version 1.2.3 --build 42
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pkgPath = path.join(root, 'package.json');
const pbxprojPath = path.join(root, 'ios/App/App.xcodeproj/project.pbxproj');

function argValue(flag) {
  const index = process.argv.indexOf(flag);
  if (index === -1) return undefined;
  return process.argv[index + 1];
}

function marketingVersionFromSemver(version) {
  const match = String(version).trim().replace(/^v/, '').match(/^(\d+)(?:\.(\d+))?(?:\.(\d+))?/);
  if (!match) {
    throw new Error(`Cannot derive MARKETING_VERSION from "${version}"`);
  }
  const major = match[1];
  const minor = match[2] ?? '0';
  const patch = match[3] ?? '0';
  return `${major}.${minor}.${patch}`;
}

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const versionInput = argValue('--version') || process.env.MARKETING_VERSION || pkg.version;
const buildInput = argValue('--build') || process.env.BUILD_NUMBER || process.env.CURRENT_PROJECT_VERSION;

const marketingVersion = marketingVersionFromSemver(versionInput);
const buildNumber = buildInput ? String(buildInput).trim() : null;

if (buildNumber && !/^\d+(\.\d+)*$/.test(buildNumber)) {
  throw new Error(`CURRENT_PROJECT_VERSION must be numeric, got "${buildNumber}"`);
}

let pbxproj = fs.readFileSync(pbxprojPath, 'utf8');
const marketingMatches = pbxproj.match(/MARKETING_VERSION = [^;]+;/g) || [];
if (marketingMatches.length === 0) {
  throw new Error('No MARKETING_VERSION entries found in project.pbxproj');
}

pbxproj = pbxproj.replace(/MARKETING_VERSION = [^;]+;/g, `MARKETING_VERSION = ${marketingVersion};`);

if (buildNumber) {
  const buildMatches = pbxproj.match(/CURRENT_PROJECT_VERSION = [^;]+;/g) || [];
  if (buildMatches.length === 0) {
    throw new Error('No CURRENT_PROJECT_VERSION entries found in project.pbxproj');
  }
  pbxproj = pbxproj.replace(/CURRENT_PROJECT_VERSION = [^;]+;/g, `CURRENT_PROJECT_VERSION = ${buildNumber};`);
}

fs.writeFileSync(pbxprojPath, pbxproj);

const summary = {
  marketingVersion,
  buildNumber: buildNumber ?? '(unchanged)',
  pbxproj: path.relative(root, pbxprojPath),
};
console.log(`Synced iOS version: ${JSON.stringify(summary)}`);
