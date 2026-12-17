---
name: unslopwording
description: Rewrites the words in a product's interface so they stop sounding AI-written and read like a person who knows the product wrote them. Works on any project and stack (web, mobile, desktop, CLI, emails): it finds every string a screen or area shows, whether in translation files or in code, scans them for AI-slop wording, and rewrites them in plain, specific language without breaking placeholders, plurals or translations. Use for "/unslopwording <screen or area>", "unslop the copy", "fix the wording", "this text sounds like AI", "make the copy natural", "rewrite the microcopy", or when interface text shows tells like "Oops!", "Seamlessly", "Unlock", "Effortlessly", "Welcome back! 👋", "It's not just X, it's Y", "Let's get started", exclamation marks, em-dash punchlines or hype words.
---

# Unslop wording

AI-written interface text fails in the same predictable ways:
- it sells instead of tells;
- it cheers at the user;
- it hedges and pads;
- it says everything in threes;
- it uses words nobody says out loud: seamless, leverage, elevate, empower.

The result reads like a brochure stapled onto a tool.

Unslopping keeps what each string is for and changes how it says it. Every string ends up telling the reader what this is, what happened, or what to do next, in the words they would use themselves.

**The test for every string:** would a calm colleague who knows this product say it out loud, to the person using it, at this moment? If not, rewrite it.

This skill changes words only. It does not touch layout, colour, features or behaviour.

## Usage

```
/unslopwording <screen, area, folder or file>
/unslopwording checkout
/unslopwording settings > billing
/unslopwording src/features/onboarding
/unslopwording locales/en.json
/unslopwording audit dashboard        # report only, change nothing
```

With no target, ask which screen or area to work on. Never rewrite a whole app unasked.

## Workflow

### 1. Learn the product's voice and nouns

Before judging any word, read what the project already decided:
- **Style guides:** `CONTENT.md`, `VOICE.md`, `STYLE.md`, `docs/**/content*`, `docs/**/voice*`, `docs/**/writing*`, `*.md` files that mention tone, voice or copy. A `README` or `AGENTS.md` / `CLAUDE.md` section about wording counts too.
- **Glossary:** the product's own nouns and status names, taken from the UI, the domain model and the database enums. Write down the 10–20 nouns this area uses; rewrites must use them, one word per concept.
- **The register already in use:** formal or casual; "you" or "your"; tú or usted, du or Sie; how the product refers to itself.
- **House conventions:** sentence case or title case, quote style, date and number formats, and whether em dashes are part of the established style.

Where the project has a deliberate voice, keep it and remove only the generic AI tells inside it. Playful is fine; generic is not. The project's own written rules win over this skill.

### 2. Find every string the target shows

- Locate the code that renders the target and follow its imports one level down: dialogs, forms, empty states, the toasts and errors it raises, and the emails or notifications it sends.
- Find where the text lives. Translation files can be:
  - **Web:** JSON (`messages/*.json`, `locales/**`, `i18n/**`, `*.arb`), YAML (`config/locales/*.yml`, Rails), Fluent `.ftl`.
  - **Server and desktop:** gettext `.po`/`.pot`, Java `.properties`, .NET `.resx`.
  - **Native:** Apple `.strings`, `.stringsdict`, `.xcstrings`; Android `res/values*/strings.xml`.
  - **Translation exchange:** XLIFF `.xlf`.

  Note which namespace or keys the target reads: `t("x.y")`, `useTranslations("x")`, `$t`, `i18n.t`, `<FormattedMessage id>`, `NSLocalizedString`, `R.string.x`, `gettext("…")`.
- With no translation files, the text is in code: JSX/template text, `title`, `placeholder`, `aria-label`, `alt` and `label` attributes, toast and alert calls, validation messages, thrown user-facing errors, constants and CLI output.
- Include the strings people see only sometimes: errors, validation, empty states, loading, confirmations, disabled-button reasons, tooltips, success messages, permission screens and 404/500 pages. That is where slop concentrates.
- List every locale the project ships. Every string you change, you change in all of them.

### 3. Scan

```bash
node <skill folder>/scripts/scan-copy.mjs <files or dirs> [--key <namespace>] [--lang <code>]
```

The scanner reads every format above, plus string literals in common source languages. It takes the language of each file from its path. It prints each suspicious string, where it lives, and why. Hits come in two levels:
- `-` **flag:** clear slop to fix.
- `?` **check:** worth a look and often fine, such as proper names in title case or a house em-dash style.

It is a first pass: it misses tone problems and catches some fine strings. Then read every string yourself against [references/patterns.md](references/patterns.md).

### 4. Audit

Write one line per problem: the key or `file:line`, the current text, and the pattern it falls into. Group the lines by pattern, so the person sees the habit and not just the instances. If the person asked for an audit only, stop here.

### 5. Decide how much to change

- **Heavy slop** (hype, cheering, hedging and threes across many strings): rewrite the target's copy as a whole, using [references/ui-copy.md](references/ui-copy.md) for each kind of element.
- **Light slop** (mostly plain, with a few tells): fix only the flagged strings and keep the voice.
- **Clean:** say so, suggest at most two or three small changes, and change nothing unless the person agrees.

### 6. Rewrite

- Apply the core rules below and the rules for each element.
- Use the facts the screen and code already have: counts, names, states, what the button actually does.
- Never invent a fact, a number, a feature or a promise to make a sentence read better.
- Calibrate against [references/examples.md](references/examples.md).
- For a language other than English, write natively in it. Don't translate the English rewrite word for word. See the language sections in [references/patterns.md](references/patterns.md#other-languages).

### 7. Keep everything wired

- **Placeholders stay byte-for-byte:** `{count}`, `{name}`, `%s`, `%1$s`, `%@`, `{{x}}`, `$1`, `:name`, `%{name}`, `{$var}`.
- **ICU and plural structure stays valid:** `{count, plural, one {…} other {…}}`, `select`, `=0`, `.stringsdict` and `<plurals>`. Rewrite every branch, not only `other`.
- **Markup stays with its words:** rich-text tags (`<link></link>`, `<b>`), HTML entities and escapes (`\n`, `\'`, `&amp;`).
- **Keys and IDs stay.** If a key's meaning changes, rename it everywhere it is used, or keep the key and change only the value.
- **Every locale gets the change**, in its own natural wording and in the register it already uses.
- **Find the old text in tests and update it:** unit, e2e, snapshots, stories, screenshots and docs. A test that finds a button by its label breaks when the label changes.
- **Watch the length:** buttons and tabs have room limits, and German and Finnish run about 30% longer than English.

### 8. Check

- Run the scanner again. Anything it still flags must be something you can justify.
- Validate the file syntax (JSON, YAML, XML, ICU), then run the project's lint, type check and tests.
- Read the target top to bottom, out loud if you can. Each string should make sense on its own, and no two should say the same thing.

### 9. Report

- A before/after table of the changed strings, grouped by pattern.
- What you left alone on purpose, and why.
- Questions for facts you couldn't verify, for example: "Is '10,000+ teams' a real figure?"

## Core rules

**Say the thing.**
- Name the action and the object: "Delete 3 files", not "Proceed"; "Save address", not "Submit".
- Use the product's real nouns, one word per concept. If it's a "project" in one place, it's a "project" everywhere, never "workspace", "board" or "space" for the same thing.
- Prefer the number, name or date the screen knows: "12 of 40 done", "Due Mar 3", not "several items" or "soon".
- Prefer the plain verb: use, help, make, start, show, send, save, fix, add, check, change. See the swap list in [references/patterns.md](references/patterns.md#swaps).

**Don't sell.** The person already has the product. Drop:
- hype adjectives: seamless, powerful, robust, intuitive, effortless, cutting-edge;
- hype verbs: unlock, supercharge, elevate, empower, transform, revolutionize, unleash;
- feature puffery: "your all-in-one hub for…".

Marketing pages may persuade, but with specific facts, not adjectives.

**Don't cheer, apologise or chat.**
- No "Oops!", "Woohoo!", "Great job!", "You're all set!", "Hang tight!" or "We're so sorry for any inconvenience".
- No "Let's…", no "Ready to…?" and no "Welcome back, Sam! 👋".
- State what happened and what comes next. A success message says what was done: "Invoice sent to Acme Ltd".

**Don't hedge or pad.**
- Cut "simply", "just", "easily", "quickly", "please note that", "it's important to", "in order to", "at this time", "currently", "may potentially" and "feel free to".
- If something is conditional, state the condition.

**No AI sentence shapes.**
- **"Not X, it's Y" contrasts:** say Y.
- **Triplets for rhythm:** "Fast, simple, and secure" becomes the one claim that is true and matters.
- **Em-dash punchlines:** "Your data — protected." Use a sentence, a comma or a period.
- **Colon reveals:** "The result: zero errors." Use a sentence.
- **Rhetorical questions as headings:** "Need help?" becomes "Help"; "Ready to publish?" becomes "Publish the post".
- **Trailing summary clauses:** "…, making it easier than ever", "…, ensuring a smooth experience". Delete them.

**Calm punctuation and case.**
- No exclamation marks in interface text.
- Sentence case for headings, buttons and labels, unless the project's style says otherwise.
- No period on buttons, labels, headings, tabs or single-phrase captions. Full sentences keep theirs.
- No emoji as decoration in labels or headings.

**Errors say three things:** what happened, why (when known and useful), and what the person can do now.
- Never just "Something went wrong".
- Don't blame the user and don't joke.
- Say whether anything was saved, sent or charged.

**Confirmations name the consequence.**
- The title is the question with its object: "Delete the 'Q3 plan' board?"
- The body says what changes, what doesn't, and whether it can be undone.
- The confirm button repeats the verb ("Delete board"). Never "OK", "Yes" or "Confirm".

**Length limits.**
- Buttons: 1–4 words.
- Headings: one line.
- Helper text and errors: one or two short sentences.

A string that needs a third sentence usually means the screen needs a different control, not more words.

**Never cut:**
- legal, consent, safety, financial or medical wording someone put there on purpose: flag it instead of rewriting;
- numbers, identifiers and error codes;
- warnings about losing data or money, or doing something twice: a plain rewrite keeps every fact in them;
- accessible names (`aria-label`, `alt`, `contentDescription`, `accessibilityLabel`);
- anything the person asked to keep.

## When a rule seems wrong here

- **A listed word is the domain's real term.** Keep it: "unlock" for a real lock or an unlocked account, "landscape" for orientation or in a maps app, "robust" in statistics, "navigate" for navigation, "magic link" for the login method, "Welcome" on a genuine first-run screen if the project's voice wants it. The lists target habits, not the dictionary.
- **The project's style guide contradicts a rule.** Follow the guide and mention the conflict in the report.
- **Regulated or contractual text.** Don't paraphrase it; point it out.
- **Brand names and product names.** Keep their official casing and spelling.

## Files

- [references/patterns.md](references/patterns.md) — the slop catalogue: every pattern with examples and the fix, patterns in Spanish, French, German and Portuguese, and the plain-word swap list.
- [references/ui-copy.md](references/ui-copy.md) — rules for each element: buttons, headings, empty states, errors, confirmations, success messages, loading, forms, tooltips, onboarding, notifications and emails, CLI output, and numbers and dates.
- [references/examples.md](references/examples.md) — before/after rewrites across different kinds of product.
- `scripts/scan-copy.mjs` — the scanner (Node 18+, no dependencies). `--self-test` checks that it works.
