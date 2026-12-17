#!/usr/bin/env node
// Scans interface copy for AI-slop wording. A first pass for a person to judge, not a verdict.
//
//   node scan-copy.mjs <file|dir>... [--key <prefix>]... [--lang <code>|all] [--json] [--no-fail]
//   node scan-copy.mjs --self-test
//
// Translation files: .json .arb .yml .yaml .po .pot .properties .strings .xml (Android strings,
// .resx) .xlf .xliff .ftl. Code: string literals and markup text in .ts .tsx .js .jsx .mjs .cjs
// .vue .svelte .astro .html .erb .hbs .swift .kt .java .dart .py .rb .go .php .cs.
// The language of a file comes from its path (en.json, es/messages.yml, values-fr/, de.lproj,
// messages_pt_BR.properties); files with no language get every rule.
// Each hit is a "flag" (clear slop) or a "check" (often fine: proper names, house em-dash style).
// Exits 1 when anything is flagged, unless --no-fail; checks never fail. No dependencies; Node 18+.

import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, extname, join, relative } from "node:path";
import assert from "node:assert/strict";

const w = (words) => new RegExp(`\\b(?:${words.join("|")})\\b`, "i");
// Accented words: \b treats accented letters as non-word characters, so bound on letters instead.
const u = (words) => new RegExp(`(?<![\\p{L}])(?:${words.join("|")})(?![\\p{L}])`, "iu");

/** [category, language ("any" for every language), pattern, what to do, level ("flag" by default)] */
const RULES = [
  // English: hype
  ["hype-verb", "en", w(["unlock(?:s|ed|ing)? (?:the |your |new |more )?(?:power\\w*|insights?|potential|growth|features?|full|hidden|exclusive|premium|pro|more|new|secrets?)", "unleash(?:es|ed|ing)?", "supercharg(?:e|es|ed|ing)", "turbocharg(?:e|ed)", "elevat(?:e|es|ed|ing) your", "empower(?:s|ed|ing|ment)?", "revolutioni[sz](?:e|es|ed|ing)", "reimagin(?:e|ed|ing)", "redefin(?:e|es|ed|ing)", "harness(?:es|ed|ing)? the", "leverag(?:e|es|ed|ing)", "utili[sz](?:e|es|ed|ing|ation)", "streamlin(?:e|es|ed|ing)", "skyrocket(?:s|ed|ing)?", "embark(?:s|ed|ing)?", "delv(?:e|es|ed|ing)", "level up", "dive (?:in|into|deeper)", "deep dive", "next level", "transform(?:s|ed|ing)? (?:the way|your|how)"]), "say the real action: send, find, add, fix, see"],
  ["hype-adjective", "en", w(["seamless(?:ly)?", "effortless(?:ly)?", "powerful", "robust", "intuitive(?:ly)?", "innovative", "cutting[- ]edge", "state[- ]of[- ]the[- ]art", "next[- ]gen(?:eration)?", "world[- ]class", "best[- ]in[- ]class", "game[- ]chang(?:er|ing)", "revolutionary", "transformative", "holistic", "all[- ]in[- ]one", "one[- ]stop", "magical(?:ly)?", "like magic", "delightful", "blazing(?:ly)?[- ]fast", "lightning[- ]fast", "hassle[- ]free", "frictionless", "unparalleled", "pivotal", "meticulous(?:ly)?", "multifaceted", "vibrant", "bespoke", "actionable", "valuable insights?", "insightful", "ai[- ]powered"]), "delete it, or state the fact behind it"],
  ["puffery", "en", /\b(?:a testament to|plays? an? (?:vital|crucial|pivotal|key|important) role|(?:stands|serves) as (?:a|an|the|one|our|your)\b|underscor(?:e|es|ing) the|at the heart of|the cornerstone of|tapestry|evolving landscape|ever[- ]changing|in today'?s (?:fast[- ]paced|digital|modern)|in an era of|at the intersection of|a new era|your (?:gateway|hub|go-to) (?:to|for)|everything you need|designed with you in mind|built for the way you work|take (?:it|your \w+) to the next level|like never before|easier than ever)\b/i, "delete, or say what it does in one line"],
  // English: chatbot voice
  ["cheering", "en", /\b(?:oops|uh[- ]?oh|whoops|yay|woo-?hoo|hooray|great job|nice work|awesome|you did it|you'?re all set|all set|all done|perfect|congrat(?:s|ulations)|great news|good news|exciting news)\b/i, "state the result plainly"],
  ["greeting", "en", /\b(?:welcome(?: back| aboard)?|hi there|hey there|hello there|good to see you)\b/i, "name the place or period instead"],
  ["invitation", "en", /\b(?:let'?s (?:get|go|dive|begin|start|explore|do)|ready to [^.?]*\?|shall we|why not try|get started|jump in|let us)(?:\b|(?<=\?))/i, "name the first concrete step"],
  ["over-polite", "en", /\b(?:please|kindly|sorry for (?:any|the) inconvenience|apologi[sz]e for (?:any|the)|thank you for your (?:patience|understanding)|we appreciate your|we'?re (?:thrilled|excited|delighted|happy) to|we'?ve got you covered|we'?ve got your back|feel free to|don'?t hesitate to|happy to help|hope this helps|friendly reminder|don'?t miss out)\b/i, "drop it; state what happened or what to do"],
  ["waiting-chatter", "en", /\b(?:hang tight|sit back|working (?:our|its) magic|just a (?:moment|sec(?:ond)?)|almost there|good things take time|bear with us)\b/i, "name the work: \"Uploading 3 files…\""],
  ["assistant-tic", "en", /\b(?:certainly|absolutely|of course|great question|let me know if|here'?s (?:the thing|what you need)|it turns out)\b/i, "delete"],
  // English: hedging and padding
  ["hedge-filler", "en", w(["simply", "just", "easily", "quickly", "basically", "actually", "really", "truly", "extremely", "incredibly", "literally", "essentially", "in order to", "please note", "note that", "it'?s (?:important|worth) (?:to note|noting|mentioning)", "keep in mind", "be sure to", "make sure to", "don'?t forget to", "you (?:may|might) want to", "potentially", "a variety of", "various", "a number of", "additionally", "moreover", "furthermore", "notably", "importantly", "interestingly", "ultimately", "in summary", "in conclusion", "at this time", "currently"]), "delete, or state the real condition"],
  ["inflated-word", "en", w(["facilitat(?:e|es|ed|ing)", "commenc(?:e|es|ed|ing)", "initiat(?:e|es|ed|ing)", "endeavou?r", "prior to", "subsequent(?:ly| to)", "in the event that", "due to the fact", "with regard to", "functionality", "solutions?", "populat(?:e|es|ed|ing)", "navigate to"]), "use the plain word (see the swap list)"],
  // English: sentence shapes and stock lines
  ["not-x-but-y", "en", /\b(?:(?:it'?s|this is|is) not (?:just|only|merely|simply)\b|not only\b.*\bbut\b|isn'?t just\b|more than just\b|no \w+, no \w+,? just\b)/i, "say the second half directly"],
  ["trailing-ing", "en", /,\s*(?:making it|ensuring|empowering|enabling|allowing you to|helping you|giving you|so you can focus)\b/i, "delete the trailing clause"],
  ["generic-error", "en", /\b(?:something went wrong|an (?:unexpected )?error (?:has )?occurred|unexpected error|try again later|invalid input|no data available|nothing (?:to see|here) yet|it'?s (?:quiet|empty|lonely) in here|are you sure\??)/i, "say what failed, whether anything changed, and what to do"],
  ["vague-label", "en", /^(?:click here|learn more|here|read more|more info|submit|ok|yes|no|confirm|proceed)\.?$/i, "name the outcome or the destination"],
  ["coming-soon", "en", /\bcoming soon\b/i, "remove the control, or say when and what"],
  // Spanish
  ["es-cheering", "es", u(["ups", "vaya", "genial", "felicidades", "todo listo", "bienvenid[oa]s?(?: de nuevo)?", "hola", "manos a la obra"]), "di el resultado sin celebrar"],
  ["es-invitation", "es", u(["comencemos", "empecemos", "descubre", "explora", "¿list[oa] para"]), "nombra el primer paso concreto"],
  ["es-hype", "es", u(["potencia(?:r|n)?", "impulsa(?:r)?", "desbloquea(?:r)?", "eleva(?:r)?", "revoluciona(?:r)?", "aprovecha(?:r)?", "sin problemas", "sin esfuerzo", "de forma fluida", "fluidamente", "fácilmente", "rápidamente", "potente", "robust[oa]", "intuitiv[oa]", "innovador[a]?", "de vanguardia", "todo en uno", "mágic[oa]", "simplemente"]), "quítalo o di el hecho concreto"],
  ["es-over-polite", "es", u(["por favor", "lamentamos las molestias", "disculpe? las molestias", "gracias por su paciencia", "gracias por tu paciencia", "no dude en", "no dudes en"]), "quítalo; di qué pasó o qué hacer"],
  ["es-generic-error", "es", u(["algo salió mal", "ha ocurrido un error", "ocurrió un error", "error inesperado", "no hay datos disponibles", "haz clic aquí", "haga clic aquí", "¿estás seguro\\?", "¿está seguro\\?"]), "di qué falló, si cambió algo y qué hacer"],
  // French
  ["fr-cheering", "fr", u(["oups", "super", "génial", "félicitations", "bon retour", "c'est parti", "allons-y", "bienvenue"]), "dites le résultat, sans célébrer"],
  ["fr-hype", "fr", u(["libérez", "boostez", "révolutionnez", "sublimez", "propulsez", "en toute simplicité", "sans effort", "fluide", "puissant", "intuitif", "innovant", "de pointe", "tout-en-un", "magique"]), "supprimez-le ou dites le fait concret"],
  ["fr-over-polite", "fr", u(["veuillez nous excuser", "gêne occasionnée", "merci de votre patience", "n'hésitez pas"]), "supprimez-le ; dites ce qui s'est passé"],
  ["fr-generic-error", "fr", u(["une erreur s'est produite", "une erreur inattendue", "aucune donnée disponible", "cliquez ici"]), "dites ce qui a échoué et quoi faire"],
  // German
  ["de-cheering", "de", u(["hoppla", "super", "toll", "glückwunsch", "willkommen zurück", "los geht's"]), "Ergebnis nennen, nicht feiern"],
  ["de-hype", "de", u(["entfesseln", "revolutionieren", "nahtlose?[nrs]?", "mühelos", "leistungsstark", "intuitiv", "innovativ", "hochmodern", "all-in-one", "entdecken sie"]), "streichen oder die konkrete Tatsache nennen"],
  ["de-over-polite", "de", u(["wir entschuldigen uns", "unannehmlichkeiten", "vielen dank für ihre geduld", "zögern sie nicht"]), "streichen; sagen, was passiert ist"],
  ["de-generic-error", "de", u(["etwas ist schiefgelaufen", "ein unerwarteter fehler", "keine daten verfügbar", "hier klicken"]), "sagen, was fehlschlug und was zu tun ist"],
  // Portuguese
  ["pt-cheering", "pt", u(["ops", "eba", "oba", "parabéns", "bem-vind[oa] de volta", "vamos lá", "bora"]), "diga o resultado, sem comemorar"],
  ["pt-hype", "pt", u(["desbloqueie", "potencialize", "turbine", "eleve", "revolucione", "sem esforço", "sem complicação", "de forma fluida", "poderos[oa]", "intuitiv[oa]", "inovador[a]?", "de ponta", "tudo em um", "mágic[oa]"]), "remova ou diga o fato concreto"],
  ["pt-over-polite", "pt", u(["pedimos desculpas pelo transtorno", "agradecemos a sua paciência", "fique à vontade", "não hesite"]), "remova; diga o que aconteceu"],
  ["pt-generic-error", "pt", u(["algo deu errado", "ocorreu um erro", "nenhum dado disponível", "clique aqui"]), "diga o que falhou e o que fazer"],
  // Typography, every language
  ["exclamation", "any", /[!¡](?!=)/, "no exclamation marks in interface text"],
  ["emoji", "any", /\p{Extended_Pictographic}/u, "no emoji in labels or text"],
  ["em-dash", "any", /\s—\s|—$/, "check for an em-dash punchline; prefer a sentence, comma or period", "check"],
];
const LANGS = new Set(RULES.map(([, lang]) => lang).filter((lang) => lang !== "any"));

const TRANSLATION_EXT = new Set([".json", ".arb", ".yml", ".yaml", ".po", ".pot", ".properties", ".strings", ".xml", ".resx", ".xlf", ".xliff", ".ftl"]);
const CODE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".vue", ".svelte", ".astro", ".html", ".erb", ".hbs", ".swift", ".kt", ".java", ".dart", ".py", ".rb", ".go", ".php", ".cs"]);
const SKIP_DIRS = new Set(["node_modules", "dist", "build", "coverage", "out", "vendor", "Pods", "target", "__pycache__", "venv"]);
const SKIP_FILE = /\.(?:spec|test|stories|snap|d)\.\w+$|(?:^|[/\\])(?:package(?:-lock)?|tsconfig|composer|bower)\.json$|\.lock$/;

/** The language a file is for, from its path; null when the path doesn't say. */
export function languageOf(file) {
  const path = file.replace(/\\/g, "/");
  const code = "([a-z]{2})(?:[-_](?:[A-Z]{2}|[A-Z][a-z]{3}|r[A-Z]{2}))?";
  const found =
    path.match(new RegExp(`values-${code}(?:/|$)`)) ??
    path.match(new RegExp(`(?:^|/)${code}\\.lproj/`)) ??
    path.match(new RegExp(`(?:^|/)${code}/[^/]+$`)) ??
    path.match(new RegExp(`(?:^|[/._-])${code}\\.[a-z]+$`)) ??
    path.match(new RegExp(`_${code}\\.properties$`));
  return found ? found[1].toLowerCase() : null;
}

/** Title Case Like This in a short phrase: 3+ long words, every one capitalised. */
function titleCase(text) {
  const words = text.replace(/\{[^}]*\}|<[^>]*>/g, " ").split(/\s+/).filter(Boolean);
  if (words.length < 3 || words.length > 10 || /[.?]$/.test(text)) return false;
  // Brand-shaped words (iCloud, EZName) and acronyms are names, not title case.
  const long = words.filter((word) => /^\p{L}{4,}$/u.test(word) && !/^\p{L}\p{Lu}/u.test(word));
  return long.length >= 3 && long.every((word) => /^\p{Lu}/u.test(word));
}

/** What a reader sees: ICU arguments, plural/select syntax, markup and printf tokens reduced. */
function visible(text) {
  return text
    .replace(/\{\s*\w+\s*,\s*(?:plural|select|selectordinal)\s*,/g, " ")
    .replace(/(?:=\d+|zero|one|two|few|many|other|\w+)\s*\{/g, " ")
    .replace(/[{}]/g, " ")
    .replace(/<\/?[\w:-]+[^>]*>/g, " ")
    .replace(/%(?:\d+\$)?[-+ #0]*\d*(?:\.\d+)?[@sdfiuxXeEgGcp]/g, " ")
    .replace(/&(?:[a-z]+|#\d+);/gi, " ");
}

/** Every rule a string breaks. A known language gets its own rules plus typography; unknown gets all. */
export function check(text, lang = null) {
  const seen = visible(text);
  const hits = [];
  for (const [category, ruleLang, pattern, fix, level = "flag"] of RULES) {
    if (lang !== null && ruleLang !== "any" && ruleLang !== lang && LANGS.has(lang)) continue;
    if (lang !== null && ruleLang !== "any" && !LANGS.has(lang)) continue;
    const match = seen.match(pattern);
    if (match) hits.push({ category, level, match: match[0].trim(), fix });
  }
  if (titleCase(text)) hits.push({ category: "title-case", level: "check", match: text, fix: "use sentence case, unless it is a proper name" });
  return hits;
}

const unquote = (value) => value.trim().replace(/^(['"])([\s\S]*)\1$/, "$2").replace(/\\(["'\\])/g, "$1");
const unxml = (value) => value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/\\'/g, "'").replace(/\\"/g, '"').trim();

function* walkJson(value, path) {
  if (typeof value === "string") yield { key: path.join("."), text: value };
  else if (Array.isArray(value)) for (const [i, item] of value.entries()) yield* walkJson(item, [...path, String(i)]);
  else if (value && typeof value === "object") {
    // ARB metadata keys (@key, @@locale) describe strings; they aren't shown.
    for (const [key, item] of Object.entries(value)) if (!key.startsWith("@")) yield* walkJson(item, [...path, key]);
  }
}

/** Strings a translation file holds, each with a key path or a line. */
function* translations(file, source) {
  const ext = extname(file);
  const lines = source.split("\n");
  const at = (index) => `${index + 1}`;
  if (ext === ".json" || ext === ".arb") {
    let parsed;
    try {
      parsed = JSON.parse(source);
    } catch {
      return;
    }
    yield* walkJson(parsed, []);
    return;
  }
  if (ext === ".yml" || ext === ".yaml") {
    // Nested keys by indentation; block scalars (| and >) read as their joined lines.
    const stack = [];
    for (let i = 0; i < lines.length; i += 1) {
      if (lines[i].trim().startsWith("#")) continue;
      const m = lines[i].match(/^(\s*)(?:- )?([\w.-]+|"[^"]+"|'[^']+'):\s*(.*)$/);
      if (!m) continue;
      const indent = m[1].length;
      while (stack.length && stack[stack.length - 1].indent >= indent) stack.pop();
      const key = unquote(m[2]);
      let value = m[3].replace(/\s+#.*$/, "");
      if (/^[|>][+-]?$/.test(value)) {
        const block = [];
        while (i + 1 < lines.length && (lines[i + 1].trim() === "" || lines[i + 1].match(/^\s*/)[0].length > indent)) {
          i += 1;
          block.push(lines[i].trim());
        }
        value = block.join(" ").trim();
      }
      if (value === "") stack.push({ indent, key });
      else yield { key: [...stack.map((entry) => entry.key), key].join("."), text: unquote(value) };
    }
    return;
  }
  if (ext === ".po" || ext === ".pot") {
    // A .pot has empty msgstr, so its msgids are the copy; a .po's msgstr is.
    const wanted = ext === ".pot" ? /^msgid(?:_plural)?\s+"(.*)"$/ : /^msgstr(?:\[\d+\])?\s+"(.*)"$/;
    for (const [i, line] of lines.entries()) {
      const m = line.match(wanted);
      if (m && m[1]) yield { line: at(i), text: m[1].replace(/\\"/g, '"') };
    }
    return;
  }
  if (ext === ".properties") {
    for (const line of lines) {
      const m = line.match(/^\s*([^#!=:\s][^=:]*?)\s*[=:]\s*(.+)$/);
      if (m) yield { key: m[1], text: m[2] };
    }
    return;
  }
  if (ext === ".strings") {
    for (const line of lines) {
      const m = line.match(/^\s*"((?:[^"\\]|\\.)*)"\s*=\s*"((?:[^"\\]|\\.)*)"\s*;/);
      if (m) yield { key: m[1], text: m[2].replace(/\\"/g, '"') };
    }
    return;
  }
  if (ext === ".ftl") {
    for (const line of lines) {
      const m = line.match(/^([\w-]+)\s*=\s*(.+)$/) ?? line.match(/^\s+\.([\w-]+)\s*=\s*(.+)$/);
      if (m) yield { key: m[1], text: m[2] };
    }
    return;
  }
  // XML families: Android <string>/<item>, .resx <value>, XLIFF <target>.
  const tag = ext === ".resx" ? "value" : ext === ".xlf" || ext === ".xliff" ? "target" : "string|item";
  for (const m of source.matchAll(new RegExp(`<(${tag})\\b([^>]*)>([\\s\\S]*?)</\\1>`, "g"))) {
    const name = m[2].match(/\bname="([^"]+)"/)?.[1];
    const text = unxml(m[3]);
    if (text) yield name ? { key: name, text } : { line: at(source.slice(0, m.index).split("\n").length - 1), text };
  }
}

/** Sentence-like text in code: markup text, text-bearing attributes, string literals. */
function* codeStrings(source) {
  for (const [index, line] of source.split("\n").entries()) {
    if (/^\s*(?:import\b|export \* from|from \S+ import|#include|using |package |\/\/|\*|\/\*)/.test(line)) continue;
    const found = new Set();
    for (const m of line.matchAll(/>([^<>{}]*\p{L}[^<>{}]*)</gu)) found.add(m[1].trim());
    for (const m of line.matchAll(/\b(?:title|placeholder|aria-label|alt|label|description|message|heading|tooltip|contentDescription|accessibilityLabel)\s*[=:]\s*["'`]([^"'`]+)["'`]/g)) found.add(m[1].trim());
    for (const m of line.matchAll(/(["'`])((?:(?!\1)[^\\]|\\.)*?)\1/g)) {
      const text = m[2];
      if (!/\p{L}{2,}/u.test(text) || !/\s/.test(text) || /\$\{|#\{/.test(text)) continue;
      // Class lists, selectors, paths and SQL are not copy.
      if (/(?:^|\s)[\w-]+:[\w-]|\b(?:p[xytblr]?|m[xytblr]?|flex|grid|text|bg|rounded|border|gap|w|h)-[\w[]/.test(text)) continue;
      if (/^\s*(?:select|insert|update|delete|with)\s/i.test(text) || /^[\w./@:-]+$/.test(text)) continue;
      found.add(text.trim());
    }
    for (const text of found) if (text) yield { line: `${index + 1}`, text };
  }
}

function* filesUnder(target) {
  if (statSync(target).isFile()) {
    yield target;
    return;
  }
  for (const entry of readdirSync(target)) {
    if (SKIP_DIRS.has(entry) || entry.startsWith(".")) continue;
    const full = join(target, entry);
    if (statSync(full).isDirectory()) yield* filesUnder(full);
    else if (!SKIP_FILE.test(full) && (TRANSLATION_EXT.has(extname(entry)) || CODE_EXT.has(extname(entry)))) yield full;
  }
}

export function scan(targets, { keys = [], lang = "all" } = {}) {
  const findings = [];
  for (const target of targets) {
    for (const file of filesUnder(target)) {
      const source = readFileSync(file, "utf8");
      // An .xml that is not a strings resource (layouts, manifests) holds no copy.
      if (extname(file) === ".xml" && !/<resources\b/.test(source.slice(0, 2000))) continue;
      const fileLang = languageOf(file);
      if (lang !== "all" && fileLang !== null && fileLang !== lang) continue;
      const entries = TRANSLATION_EXT.has(extname(file)) ? translations(file, source) : codeStrings(source);
      for (const entry of entries) {
        if (keys.length > 0 && !(entry.key && keys.some((key) => entry.key === key || entry.key.startsWith(`${key}.`)))) continue;
        const hits = check(entry.text, fileLang ?? (lang === "all" ? null : lang));
        if (hits.length === 0) continue;
        const where = relative(process.cwd(), file) || basename(file);
        findings.push({ place: entry.key ? `${where}#${entry.key}` : `${where}:${entry.line}`, text: entry.text, hits });
      }
    }
  }
  return findings;
}

function selfTest() {
  const flagged = (text, category, lang = null) => check(text, lang).some((hit) => hit.category === category);
  // English
  assert.ok(flagged("Oops! Something went wrong.", "cheering"));
  assert.ok(flagged("Oops! Something went wrong.", "generic-error"));
  assert.ok(flagged("Oops! Something went wrong.", "exclamation"));
  assert.ok(flagged("Seamlessly manage your projects", "hype-adjective"));
  assert.ok(flagged("Unlock powerful insights", "hype-verb"));
  assert.ok(flagged("It's not just a list, it's your command center", "not-x-but-y"));
  assert.ok(flagged("Welcome back, Sam 👋", "emoji"));
  assert.ok(flagged("Get Started With Your Projects Today", "title-case"));
  assert.ok(flagged("Simply click the button", "hedge-filler"));
  assert.ok(flagged("Invoicing — reimagined", "em-dash"));
  assert.ok(flagged("Exports run faster, making it easier than ever", "trailing-ing"));
  assert.ok(flagged("Ready to publish your post?", "invitation"));
  assert.ok(flagged("It stands as a testament to care", "puffery"));
  assert.ok(!flagged("12 of 40 ready to ship", "invitation"));
  assert.ok(!flagged("Synced to iCloud", "title-case"));
  assert.ok(!flagged("The approval stands as it was.", "puffery"));
  assert.ok(!flagged("Unlock door", "hype-verb"), "a real lock is not hype");
  assert.ok(!flagged("Send a magic link", "hype-adjective"), "a magic link is a login method");
  // ICU, printf and markup are not prose.
  assert.deepEqual(check("{count, plural, one {Delete # file} other {Delete # files}}"), []);
  assert.deepEqual(check("Uploaded %1$d of %2$d files"), []);
  for (const clean of ["Changes saved", "Couldn't save the draft. Your changes are still here.", "Delete the board?", "No invoices yet", "Step 2 of 4", "Invoice sent to <b>{client}</b>"]) {
    assert.deepEqual(check(clean), [], clean);
  }
  // Other languages; a pinned language silences the others' word rules.
  assert.ok(flagged("¡Ups! Algo salió mal", "es-generic-error", "es"));
  assert.ok(flagged("Potencia tu flujo sin esfuerzo", "es-hype", "es"));
  assert.ok(flagged("Oups ! Une erreur s'est produite.", "fr-generic-error", "fr"));
  assert.ok(flagged("Nahtlose Zusammenarbeit, mühelos", "de-hype", "de"));
  assert.ok(flagged("Ops! Algo deu errado.", "pt-generic-error", "pt"));
  assert.ok(!flagged("Hola", "es-cheering", "en"));
  assert.ok(!flagged("Super", "de-cheering", "en"));
  assert.ok(flagged("Hoppla!", "exclamation", "de"));
  assert.ok(flagged("Ciao! 🎉", "emoji", "it"), "typography applies to any language");
  // Languages from paths.
  assert.equal(languageOf("messages/es.json"), "es");
  assert.equal(languageOf("config/locales/pt-BR.yml"), "pt");
  assert.equal(languageOf("app/src/main/res/values-fr/strings.xml"), "fr");
  assert.equal(languageOf("App/de.lproj/Localizable.strings"), "de");
  assert.equal(languageOf("locales/es/common.json"), "es");
  assert.equal(languageOf("src/i18n/messages_pt_BR.properties"), "pt");
  assert.equal(languageOf("src/components/Header.tsx"), null);
  // Every format yields its strings.
  const dir = mkdtempSync(join(tmpdir(), "scan-copy-"));
  const files = {
    "en.json": JSON.stringify({ home: { title: "Welcome back!", ok: "Changes saved" } }),
    "en.yml": 'en:\n  home:\n    title: "Oops, something went wrong"\n    body: |\n      Simply click\n      the button\n',
    "en.po": 'msgid "Save"\nmsgstr "Seamlessly save"\n',
    "messages_en.properties": "home.title=Let's get started\n",
    "Localizable.strings": '"home.title" = "Unleash your potential";\n',
    "strings.xml": '<resources>\n  <string name="home_title">Hang tight</string>\n</resources>\n',
    "Resources.resx": '<root><data name="Title"><value>An unexpected error occurred</value></data></root>',
    "app.xlf": "<xliff><file><unit><segment><source>Hi</source><target>Woohoo, all done</target></segment></unit></file></xliff>",
    "en.ftl": "home-title = Effortlessly manage projects\n",
    "Page.tsx": 'export const P = () => <button aria-label="Close">Let\'s go</button>;\nconst cls = "flex gap-2 text-sm";\n',
    "view.swift": 'Text("Something went wrong")\n',
  };
  for (const [name, body] of Object.entries(files)) writeFileSync(join(dir, name), body);
  const places = scan([dir]).map((finding) => basename(finding.place));
  rmSync(dir, { recursive: true });
  for (const expected of ["en.json#home.title", "en.yml#en.home.title", "en.yml#en.home.body", "en.po:2", "messages_en.properties#home.title", "Localizable.strings#home.title", "strings.xml#home_title", "Resources.resx:1", "app.xlf:1", "en.ftl#home-title", "Page.tsx:1", "view.swift:1"]) {
    assert.ok(places.includes(expected), `${expected} not found in ${places.join(", ")}`);
  }
  assert.ok(!places.includes("en.json#home.ok"), "a clean string was flagged");
  assert.ok(!places.includes("Page.tsx:2"), "a class list was flagged");
  assert.equal(check("Eastern Time - US And Canada")[0]?.level, "check", "title case is a check, not a flag");
  assert.equal(check("Oops")[0]?.level, "flag");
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
    else if (arg === "--lang") lang = (argv[(i += 1)] ?? "all").toLowerCase().split(/[-_]/)[0];
    else if (arg === "--json") json = true;
    else if (arg === "--no-fail") fail = false;
    else targets.push(arg);
  }
  if (targets.length === 0 || argv.includes("--help") || argv.includes("-h")) {
    console.error("usage: scan-copy.mjs <file|dir>... [--key <prefix>]... [--lang <code>|all] [--json] [--no-fail] | --self-test");
    process.exit(2);
  }

  const findings = scan(targets, { keys, lang });
  if (json) {
    console.log(JSON.stringify(findings, null, 2));
  } else {
    const byCategory = new Map();
    for (const finding of findings) {
      console.log(`${finding.place}\n  "${finding.text}"`);
      for (const hit of finding.hits) {
        console.log(`  ${hit.level === "check" ? "?" : "-"} ${hit.category}: "${hit.match}" → ${hit.fix}`);
        byCategory.set(hit.category, (byCategory.get(hit.category) ?? 0) + 1);
      }
    }
    const summary = [...byCategory].sort((a, b) => b[1] - a[1]).map(([category, count]) => `${category} ${count}`);
    const flags = findings.filter((finding) => finding.hits.some((hit) => hit.level === "flag")).length;
    console.log(`\n${flags} string(s) flagged, ${findings.length - flags} to check${summary.length ? `: ${summary.join(", ")}` : ""}`);
    console.log('("-" is slop to fix; "?" is worth a look and often fine, such as proper names or a house em-dash style)');
  }
  if (fail && findings.some((finding) => finding.hits.some((hit) => hit.level === "flag"))) process.exit(1);
}

main(process.argv.slice(2));
