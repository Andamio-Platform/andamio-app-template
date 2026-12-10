#!/usr/bin/env tsx
/**
 * npm run seed
 *
 * Seeds a working course and project on Cardano preprod using `andamio init`.
 *
 * Prerequisites:
 *   1. andamio CLI installed  →  https://github.com/Andamio-Platform/andamio-cli
 *   2. ANDAMIO_API_KEY set in .env (the CLI reads from its own config,
 *      but the API key identifies your app on the gateway)
 *
 * Usage:
 *   npm run seed
 *   npm run seed -- --alias my-alias --blockfrost-id preprodXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
 *   npm run seed -- --skip-fund-check   # wallet already funded
 *
 * Flags (passed through to andamio init):
 *   --alias          Andamio on-chain alias (prompted if omitted)
 *   --blockfrost-id  Blockfrost preprod project ID (prompted if omitted)
 *   --course-title   Title for the seed course  (default: "My First Course")
 *   --project-title  Title for the seed project (default: "My First Project")
 *   --keys-dir       Where to write keypair files (default: ./.seed-keys)
 *   --skip-fund-check  Skip the faucet funding pause
 */

import { execFileSync, spawnSync } from "child_process";
import { existsSync, writeFileSync } from "fs";
import { resolve } from "path";

// ── 1. Check andamio CLI is available ────────────────────────────────────────

function checkCLI(): string {
  const result = spawnSync("andamio", ["--version"], { encoding: "utf-8" });
  if (result.error || result.status !== 0) {
    console.error(`
ERROR: andamio CLI not found.

Install it from: https://github.com/Andamio-Platform/andamio-cli/releases

  macOS/Linux (Homebrew):
    brew install Andamio-Platform/tap/andamio

  Or download a binary for your platform and add it to PATH.

Then run: npm run seed
`);
    process.exit(1);
  }
  return (result.stdout ?? "").trim();
}

// ── 2. Parse passthrough flags ────────────────────────────────────────────────

function buildInitArgs(argv: string[]): string[] {
  const passthroughFlags = [
    "--alias",
    "--blockfrost-id",
    "--course-title",
    "--project-title",
    "--skip-fund-check",
  ];

  const args: string[] = ["init"];

  // Default keys dir to .seed-keys so they don't clutter the project root
  let hasKeysDir = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (arg === "--keys-dir") {
      hasKeysDir = true;
      args.push(arg, argv[i + 1] ?? ".seed-keys");
      i++;
    } else if (passthroughFlags.some((f) => arg === f || arg.startsWith(`${f}=`))) {
      args.push(arg);
      // If the flag takes a value and it's the next arg (not --flag=value form)
      if (!arg.includes("=") && arg !== "--skip-fund-check" && argv[i + 1] && !argv[i + 1]!.startsWith("--")) {
        args.push(argv[i + 1]!);
        i++;
      }
    }
  }

  if (!hasKeysDir) {
    args.push("--keys-dir", ".seed-keys");
  }

  // Output as JSON so we can parse course_id / project_id
  args.push("--output", "json");

  return args;
}

// ── 3. Run andamio init ───────────────────────────────────────────────────────

function runInit(args: string[]): { alias: string; course_id: string; project_id: string } {
  console.log("\nRunning: andamio", args.join(" "), "\n");

  let stdout = "";
  try {
    stdout = execFileSync("andamio", args, {
      stdio: ["inherit", "pipe", "inherit"], // stdin interactive, stderr to terminal, capture stdout
      encoding: "utf-8",
    });
  } catch (err: unknown) {
    const e = err as { status?: number };
    console.error(`\nandamio init failed (exit ${e.status ?? "unknown"}).`);
    console.error("Check the output above for details.");
    process.exit(e.status ?? 1);
  }

  // andamio init writes progress to stderr and JSON to stdout
  const jsonLine = stdout.trim().split("\n").findLast((l) => l.trim().startsWith("{"));
  if (!jsonLine) {
    console.error("\nERROR: andamio init did not produce JSON output.");
    console.error("stdout was:", stdout);
    process.exit(1);
  }

  try {
    return JSON.parse(jsonLine) as { alias: string; course_id: string; project_id: string };
  } catch {
    console.error("\nERROR: Could not parse JSON from andamio init output:");
    console.error(jsonLine);
    process.exit(1);
  }
}

// ── 4. Write output file ──────────────────────────────────────────────────────

function writeOutputFile(result: { alias: string; course_id: string; project_id: string }): string {
  const outputPath = resolve(".seed-output.json");
  writeFileSync(outputPath, JSON.stringify(result, null, 2) + "\n", "utf-8");
  return outputPath;
}

// ── Main ──────────────────────────────────────────────────────────────────────

function main() {
  const argv = process.argv.slice(2);

  console.log("┌─────────────────────────────────────────┐");
  console.log("│          Andamio App Seed Script        │");
  console.log("└─────────────────────────────────────────┘");
  console.log("\nChecking prerequisites...");

  const version = checkCLI();
  console.log(`  ✓ andamio CLI found${version ? ` (${version})` : ""}`);

  if (!existsSync(".env")) {
    console.warn("\nWARNING: .env not found. Copy .env.example to .env and set ANDAMIO_API_KEY before running npm run dev.\n");
  }

  const initArgs = buildInitArgs(argv);
  const result = runInit(initArgs);

  const outputPath = writeOutputFile(result);

  console.log("\n┌─────────────────────────────────────────┐");
  console.log("│              Seed Complete              │");
  console.log("└─────────────────────────────────────────┘");
  console.log(`\n  Alias:      ${result.alias}`);
  console.log(`  Course ID:  ${result.course_id}`);
  console.log(`  Project ID: ${result.project_id}`);
  console.log(`\n  Saved to: ${outputPath}`);
  console.log("\n  Next steps:");
  console.log("    npm run dev");
  console.log(`    → Go to /course and look for "${result.course_id}"`);
  console.log(`    → Go to /project and look for "${result.project_id}"`);
  console.log("    → Or click My Courses / My Projects to see just yours\n");
}

main();
