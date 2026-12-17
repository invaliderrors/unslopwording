#!/usr/bin/env node
// Scans interface copy for AI-slop wording. A first pass for a person to judge, not a verdict.
//
//   node scan-copy.mjs <file|dir>... [--key <prefix>]... [--lang en|es|all] [--json] [--no-fail]
//   node scan-copy.mjs --self-test
//
// Reads message catalogues (.json, .po) and string literals / JSX text in code
// (.ts .tsx .js .jsx .mjs .vue .svelte .astro .html). Exits 1 when anything is flagged,
// unless --no-fail. No dependencies; Node 18+.

import { readFileSync, readdirSync, statSync } from "node:fs";
import { extname, join, relative } from "node:path";
import assert from "node:assert/strict";

const w = (words) => new RegExp(`\\b(?:${words.join("|")})\\b`, "i");
// Spanish words carry accents, which \b treats as non-word characters; bound on letters instead.
const ws = (words) => new RegExp(`(?<![\\p{L}])(?:${words.join("|")})(?![\\p{L}])`, "iu");

/** [category, lang ("en" | "es" | "any"), pattern, what to do] */
const RULES = [
  // Hype
  ["hype-verb", "en", w(["unlock(?:s|ed|ing)?", "unleash(?:es|ed|ing)?", "supercharg(?:e|es|ed|ing)", "turbocharg(?:e|ed)", "elevat(?:e|es|ed|ing)", "empower(?:s|ed|ing|ment)?", "revolutioni[sz](?:e|es|ed|ing)", "reimagin(?:e|ed|ing)", "redefin(?:e|es|ed|ing)", "harness(?:es|ed|ing)?", "leverag(?:e|es|ed|ing)", "utili[sz](?:e|es|ed|ing|ation)", "streamlin(?:e|es|ed|ing)", "skyrocket(?:s|ed|ing)?", "embark(?:s|ed|ing)?", "delv(?:e|es|ed|ing)", "level up", "dive (?:in|into|deeper)", "deep dive", "next level", "transform(?:s|ed|ing)? (?:the way|your|how)"]), "say the real action: send, find, add, fix, see"],
  ["hype-adjective", "en", w(["seamless(?:ly)?", "effortless(?:ly)?", "powerful", "robust", "intuitive(?:ly)?", "innovative", "cutting[- ]edge", "state[- ]of[- ]the[- ]art", "next[- ]gen(?:eration)?", "world[- ]class", "best[- ]in[- ]class", "game[- ]chang(?:er|ing)", "revolutionary", "transformative", "holistic", "all[- ]in[- ]one", "one[- ]stop", "magic(?:al|ally)?", "delightful", "blazing(?:ly)?[- ]fast", "lightning[- ]fast", "hassle[- ]free", "frictionless", "unparalleled", "pivotal", "meticulous(?:ly)?", "multifaceted", "vibrant", "bespoke", "actionable", "valuable insights?", "insightful"]), "delete it, or state the fact behind it"],
  ["puffery", "en", /\b(?:a testament to|plays? an? (?:vital|crucial|pivotal|key|important) role|(?:stands|serves) as (?:a|an|the|one|our|your)\b|underscor(?:e|es|ing) the|at the heart of|the cornerstone of|tapestry|evolving landscape|ever[- ]changing|in today'?s (?:fast[- ]paced|digital|modern)|in an era of|at the intersection of|a new era|your (?:gateway|hub|go-to) (?:to|for)|everything you need|designed with you in mind|built for the way you work|take (?:it|your \w+) to the next level|like never before|easier than ever)\b/i, "delete, or say what it does in one line"],
  // Chatbot voice
  ["cheering", "en", /\b(?:oops|uh[- ]?oh|whoops|yay|woo-?hoo|hooray|great job|nice work|awesome|you did it|you'?re all set|all set|all done|perfect|congrat(?:s|ulations)|great news|good news)\b/i, "state the result plainly"],
  ["greeting", "en", /\b(?:welcome(?: back)?|hi there|hey there|hello there|good to see you)\b/i, "name the place or period instead"],
  ["invitation", "en", /\b(?:let'?s (?:get|go|dive|begin|start|explore|do)|ready to [^.?]*\?|shall we|why not try|get started|jump in|let us)(?:\b|(?<=\?))/i, "name the first concrete step"],
  ["over-polite", "en", /\b(?:please|kindly|sorry for (?:any|the) inconvenience|apologi[sz]e for (?:any|the)|thank you for your (?:patience|understanding)|we appreciate your|we'?re (?:thrilled|excited|delighted|happy) to|we'?ve got you covered|we'?ve got your back|feel free to|don'?t hesitate to|happy to help|hope this helps)\b/i, "drop it; state what happened or what to do"],
  ["waiting-chatter", "en", /\b(?:hang tight|sit back|working (?:our|its) magic|just a (?:moment|sec(?:ond)?)|almost there|good things take time|bear with us)\b/i, "name the work: \"Sending 17 claims…\""],
  ["assistant-tic", "en", /\b(?:certainly|absolutely|of course|great question|let me know if|here'?s (?:the thing|what you need)|it turns out)\b/i, "delete"],
  // Hedging and padding
  ["hedge-filler", "en", w(["simply", "just", "easily", "quickly", "basically", "actually", "really", "truly", "extremely", "incredibly", "literally", "essentially", "in order to", "please note", "note that", "it'?s (?:important|worth) (?:to note|noting|mentioning)", "keep in mind", "be sure to", "make sure to", "don'?t forget to", "you (?:may|might) want to", "potentially", "a variety of", "various", "a number of", "additionally", "moreover", "furthermore", "notably", "importantly", "interestingly", "ultimately", "in summary", "in conclusion", "at this time", "currently"]), "delete, or state the real condition"],
  ["inflated-word", "en", w(["facilitat(?:e|es|ed|ing)", "commenc(?:e|es|ed|ing)", "initiat(?:e|es|ed|ing)", "endeavou?r", "prior to", "subsequent(?:ly| to)", "in the event that", "due to the fact", "with regard to", "functionality", "solutions?", "populat(?:e|es|ed|ing)", "navigate to", "interact with"]), "use the plain word (see the swap list)"],
  // Sentence shapes
  ["not-x-but-y", "en", /\b(?:(?:it'?s|this is|is) not (?:just|only|merely|simply)\b|not only\b.*\bbut\b|isn'?t just\b|more than just\b|no \w+, no \w+,? just\b)/i, "say the second half directly"],
  ["trailing-ing", "en", /,\s*(?:making it|ensuring|empowering|enabling|allowing you to|helping you|giving you|so you can focus)\b/i, "delete the trailing clause"],
  ["generic-error", "en", /\b(?:something went wrong|an (?:unexpected )?error (?:has )?occurred|unexpected error|try again later|invalid input|no data available|nothing (?:to see|here) yet|it'?s (?:quiet|empty|lonely) in here|are you sure\??)\b/i, "say what failed, whether anything changed, and what to do"],
  ["vague-link", "en", /^(?:click here|learn more|here|read more|more info|submit|ok|yes|no|confirm|proceed|continue)\.?$/i, "name the outcome or the destination"],
  ["coming-soon", "en", /\bcoming soon\b/i, "remove the control, or say when and what"],
  // Spanish
  ["es-cheering", "es", ws(["ups", "vaya", "genial", "felicidades", "todo listo", "bienvenid[oa]s?(?: de nuevo)?", "hola"]), "di el resultado sin celebrar"],
  ["es-invitation", "es", ws(["comencemos", "empecemos", "manos a la obra", "descubre", "explora", "¿listo para"]), "nombra el primer paso concreto"],
  ["es-hype", "es", ws(["potencia(?:r|n)?", "impulsa(?:r)?", "desbloquea(?:r)?", "eleva(?:r)?", "revoluciona(?:r)?", "aprovecha(?:r)?", "sin problemas", "sin esfuerzo", "de forma fluida", "fluidamente", "fácilmente", "rápidamente", "potente", "robust[oa]", "intuitiv[oa]", "innovador[a]?", "de vanguardia", "todo en uno", "mágic[oa]", "simplemente"]), "quítalo o di el hecho concreto"],
  ["es-over-polite", "es", ws(["por favor", "lamentamos las molestias", "disculpe? las molestias", "gracias por su paciencia", "gracias por tu paciencia", "no dude en", "no dudes en"]), "quítalo; di qué pasó o qué hacer"],
  ["es-generic-error", "es", ws(["algo salió mal", "ha ocurrido un error", "ocurrió un error", "error inesperado", "no hay datos disponibles", "haz clic aquí", "haga clic aquí", "¿estás seguro\\?", "¿está seguro\\?"]), "di qué falló, si cambió algo y qué hacer"],
  // Typography (any language)
  ["exclamation", "any", /[!¡](?!=)/, "no exclamation marks in interface text"],
  ["emoji", "any", /\p{Extended_Pictographic}/u, "no emoji in labels or text"],
  ["em-dash", "any", /\s—\s|—$/, "check for an em-dash punchline; prefer a sentence, comma or period"],
];

const CATALOGUE = new Set([".json", ".po"]);
const CODE = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".vue", ".svelte", ".astro", ".html"]);
const SKIP_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", "coverage", ".turbo", "out"]);

/** Title Case Like This, in a short phrase: every word of 4+ letters capitalised, 3+ words. */
function titleCase(text) {
  const words = text.replace(/\{[^}]*\}|<[^>]*>/g, " ").split(/\s+/).filter(Boolean);
  if (words.length < 3 || words.length > 10 || /[.?]$/.test(text)) return false;
  // Brand-shaped words (iCloud, iPhone) and acronyms are names, not title case.
  const long = words.filter((word) => /^\p{L}{4,}$/u.test(word) && !/^\p{L}\p{Lu}/u.test(word));
  return long.length >= 3 && long.every((word) => /^\p{Lu}/u.test(word));
}

/** The text a reader sees: ICU arguments and plural/select syntax reduced to their branch texts. */
function visible(text) {
  return text
    .replace(/\{\s*\w+\s*,\s*(?:plural|select|selectordinal)\s*,/g, " ")
    .replace(/(?:=\d+|zero|one|two|few|many|other|\w+)\s*\{/g, " ")
    .replace(/[{}]/g, " ")
    .replace(/<\/?[\w-]+[^>]*>/g, " ");
}

export function check(text, lang = "all") {
  const seen = visible(text);
  const hits = [];
  for (const [category, ruleLang, pattern, fix] of RULES) {
    if (lang !== "all" && ruleLang !== "any" && ruleLang !== lang) continue;
    const match = seen.match(pattern);
    if (match) hits.push({ category, match: match[0].trim(), fix });
  }
  if (titleCase(text)) hits.push({ category: "title-case", match: text, fix: "use sentence case, unless it is a proper name" });
  return hits;
}

function* walkJson(value, path) {
  if (typeof value === "string") yield { where: path.join("."), text: value };
  else if (Array.isArray(value)) for (const [i, item] of value.entries()) yield* walkJson(item, [...path, String(i)]);
  else if (value && typeof value === "object") for (const [key, item] of Object.entries(value)) yield* walkJson(item, [...path, key]);
}

function* stringsOf(file, source) {
  const ext = extname(file);
  if (ext === ".json") {
    let parsed;
    try {
      parsed = JSON.parse(source);
    } catch {
      return;
    }
    yield* walkJson(parsed, []);
    return;
  }
  if (ext === ".po") {
    for (const [index, line] of source.split("\n").entries()) {
      const m = line.match(/^msgstr\s+"(.*)"$/);
      if (m && m[1]) yield { where: `${file}:${index + 1}`, text: m[1] };
    }
    return;
  }
  const lines = source.split("\n");
  for (const [index, line] of lines.entries()) {
    if (/^\s*(?:import|export \* from|\/\/|\*|\/\*)/.test(line)) continue;
    const found = new Set();
    // JSX / HTML text between tags.
    for (const m of line.matchAll(/>([^<>{}]*\p{L}[^<>{}]*)</gu)) found.add(m[1].trim());
    // Text-bearing attributes.
    for (const m of line.matchAll(/\b(?:title|placeholder|aria-label|alt|label|description|message|heading|tooltip)\s*[=:]\s*["'`]([^"'`]+)["'`]/g)) found.add(m[1].trim());
    // Sentence-like string literals: letters and a space, not a class list or a path.
    for (const m of line.matchAll(/(["'`])((?:(?!\1)[^\\]|\\.)*?)\1/g)) {
      const text = m[2];
      if (!/\p{L}{2,}/u.test(text) || !/\s/.test(text) || /\$\{/.test(text)) continue;
      if (/(?:^|\s)[\w-]+:[\w-]|\b(?:px|py|mt|mb|flex|grid|text|bg|rounded|border|gap)-/.test(text)) continue;
      if (/^[\w./@-]+$/.test(text)) continue;
      found.add(text.trim());
    }
    for (const text of found) if (text) yield { where: `${file}:${index + 1}`, text };
  }
}

function* filesUnder(target) {
  const stat = statSync(target);
  if (stat.isFile()) {
    yield target;
    return;
  }
  for (const entry of readdirSync(target)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(target, entry);
    const sub = statSync(full);
    if (sub.isDirectory()) yield* filesUnder(full);
    else if (/\.(?:spec|test|stories)\.[jt]sx?$/.test(entry)) continue;
    else if (CATALOGUE.has(extname(entry)) || CODE.has(extname(entry))) yield full;
  }
}

function selfTest() {
  const flagged = (text, category, lang) => check(text, lang).some((hit) => hit.category === category);
  assert.ok(flagged("Oops! Something went wrong.", "cheering"));
  assert.ok(flagged("Oops! Something went wrong.", "generic-error"));
  assert.ok(flagged("Oops! Something went wrong.", "exclamation"));
  assert.ok(flagged("Seamlessly manage your claims", "hype-adjective"));
  assert.ok(flagged("Unlock powerful insights", "hype-verb"));
  assert.ok(flagged("It's not just a list, it's your command center", "not-x-but-y"));
  assert.ok(flagged("Welcome back, Sam 👋", "emoji"));
  assert.ok(flagged("Get Started With Your Claims Today", "title-case"));
  assert.ok(flagged("Ready to send your batch?", "invitation"));
  assert.ok(!flagged("17 of 29 ready to send again", "invitation"));
  assert.ok(!flagged("Synced to iCloud", "title-case"));
  assert.ok(!flagged("The approval stands as it was.", "puffery"));
  assert.ok(flagged("It stands as a testament to care", "puffery"));
  assert.ok(!flagged("Unmatched remittance claims", "hype-adjective"));
  assert.ok(flagged("Simply click the button", "hedge-filler"));
  assert.ok(flagged("Batches — reimagined", "em-dash"));
  assert.ok(flagged("¡Ups! Algo salió mal", "es-generic-error", "es"));
  assert.ok(flagged("Potencia tu flujo sin esfuerzo", "es-hype", "es"));
  assert.ok(flagged("Exports run faster, making it easier than ever", "trailing-ing"));
  // ICU structure is not prose: its keywords and arguments must not trip the rules.
  assert.deepEqual(check("{count, plural, one {Send # claim} other {Send # claims}}"), []);
  for (const clean of [
    "Member ID saved",
    "The batch couldn't be created. Nothing has been changed.",
    "Make a new batch with {count} claims?",
    "No claims are waiting to be sent",
    "Remove {claim} from batch",
    "Step 2 of 4",
  ]) assert.deepEqual(check(clean), [], clean);
  // Spanish rules stay quiet on English text when the language is pinned.
  assert.ok(!flagged("Hola", "es-cheering", "en"));
  console.log("self-test passed");
}

function main(argv) {
  if (argv.includes("--self-test")) return selfTest();
  const keys = [];
  const targets = [];
  let lang = "all";
  let json = false;
  let fail = true;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--key") keys.push(argv[(i += 1)] ?? "");
    else if (arg === "--lang") lang = argv[(i += 1)] ?? "all";
    else if (arg === "--json") json = true;
    else if (arg === "--no-fail") fail = false;
    else targets.push(arg);
  }
  if (targets.length === 0) {
    console.error("usage: scan-copy.mjs <file|dir>... [--key <prefix>] [--lang en|es|all] [--json] [--no-fail]");
    process.exit(2);
  }

  const findings = [];
  for (const target of targets) {
    for (const file of filesUnder(target)) {
      const isCatalogue = extname(file) === ".json";
      // A catalogue's language from its name (en.json, es-MX.json); code is checked against both.
      const fileLang = isCatalogue ? (/(?:^|[/._-])(es)(?:[-_][A-Za-z]+)?\.json$/.test(file) ? "es" : /(?:^|[/._-])en(?:[-_][A-Za-z]+)?\.json$/.test(file) ? "en" : lang) : lang;
      if (isCatalogue && lang !== "all" && fileLang !== lang) continue;
      const source = readFileSync(file, "utf8");
      for (const { where, text } of stringsOf(file, source)) {
        if (isCatalogue && keys.length > 0 && !keys.some((key) => where === key || where.startsWith(`${key}.`))) continue;
        const hits = check(text, fileLang);
        if (hits.length > 0) {
          const place = isCatalogue ? `${relative(process.cwd(), file)}#${where}` : relative(process.cwd(), where);
          findings.push({ place, text, hits });
        }
      }
    }
  }

  if (json) {
    console.log(JSON.stringify(findings, null, 2));
  } else {
    const byCategory = new Map();
    for (const finding of findings) {
      console.log(`${finding.place}\n  "${finding.text}"`);
      for (const hit of finding.hits) {
        console.log(`  - ${hit.category}: "${hit.match}" → ${hit.fix}`);
        byCategory.set(hit.category, (byCategory.get(hit.category) ?? 0) + 1);
      }
    }
    const summary = [...byCategory].sort((a, b) => b[1] - a[1]).map(([category, count]) => `${category} ${count}`);
    console.log(`\n${findings.length} string(s) flagged${summary.length ? `: ${summary.join(", ")}` : ""}`);
  }
  if (fail && findings.length > 0) process.exit(1);
}

main(process.argv.slice(2));
