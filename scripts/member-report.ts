#!/usr/bin/env npx tsx
// Prints a change in the number of members and the count of testimonials
// pending evaluation, and nothing otherwise.
// Usage: tsx member-report.ts [--force]
//   --force  print the current counts even if nothing changed
// Env vars: CLOUDFLARE_ACCOUNT_ID, D1_KYKEON_ID, D1_API_TOKEN

import * as fs from "fs";
import * as path from "path";

const STATE_HOME = process.env.XDG_STATE_HOME || `${process.env.HOME}/.local/state`;
const STATE_FILE = `${STATE_HOME}/kykeon/member-count`;
const COUNTS_SQL =
    "SELECT (SELECT COUNT(*) FROM subscribers) AS members, " +
    "(SELECT COUNT(*) FROM testimonials WHERE approved = 0) AS pending";

interface NewMember {
    email: string;
    wants_book_copy: number;
}

interface Counts {
    members: number;
    pending: number;
}

async function query<T>(sql: string): Promise<T[]> {
    const { CLOUDFLARE_ACCOUNT_ID, D1_KYKEON_ID, D1_API_TOKEN } = process.env;
    if (!CLOUDFLARE_ACCOUNT_ID || !D1_KYKEON_ID || !D1_API_TOKEN) {
        throw new Error("Missing credentials: CLOUDFLARE_ACCOUNT_ID, D1_KYKEON_ID, D1_API_TOKEN");
    }
    const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/d1/database/${D1_KYKEON_ID}/query`,
        {
            method: "POST",
            headers: { Authorization: `Bearer ${D1_API_TOKEN}`, "Content-Type": "application/json" },
            body: JSON.stringify({ sql }),
        }
    );
    const body = await response.json();
    if (!response.ok || !body.success) {
        throw new Error(`D1 query failed (${response.status}): ${JSON.stringify(body.errors)}`);
    }
    return body.result[0].results;
}

async function queryCounts(): Promise<Counts> {
    return (await query<Counts>(COUNTS_SQL))[0];
}

function queryNewestMembers(limit: number): Promise<NewMember[]> {
    return query<NewMember>(
        `SELECT email, wants_book_copy FROM subscribers ORDER BY rowid DESC LIMIT ${Math.floor(limit)}`
    );
}

function readPreviousMembers(): number | null {
    try {
        return Number(fs.readFileSync(STATE_FILE, "utf-8"));
    } catch {
        return null;
    }
}

async function main() {
    const force = process.argv.includes("--force");
    const { members, pending } = await queryCounts();
    const previous = readPreviousMembers() ?? members;

    fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
    fs.writeFileSync(STATE_FILE, String(members));

    if (members !== previous || force) {
        const delta = members - previous;
        console.log(`Members: ${previous} -> ${members} (${delta >= 0 ? "+" : ""}${delta})`);
        if (delta > 0) {
            for (const { email, wants_book_copy } of (await queryNewestMembers(delta)).reverse()) {
                console.log(`  ${email} (book copy: ${wants_book_copy ? "yes" : "no"})`);
            }
        }
    }
    if (pending > 0) console.log(`Testimonials pending evaluation: ${pending}`);
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
