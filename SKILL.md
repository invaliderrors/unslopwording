---
name: unslopwording
description: Rewrites the words on a screen so they stop sounding AI-written and read like a person who knows the product wrote them. Finds every string the screen shows (message catalogues, JSX text, labels, placeholders, toasts, errors, empty states, dialogs, aria labels), scans them for AI-slop wording, then rewrites them in plain, specific language without breaking placeholders, plurals or translations. Use for "/unslopwording <screen>", "unslop the copy", "fix the wording", "this text sounds like AI", "make the copy natural", or when UI text shows tells like "Oops!", "Seamlessly", "Unlock", "Effortlessly", "Welcome back! 👋", "It's not just X, it's Y", "Let's get started", exclamation marks, em-dash punchlines or hype words.
---

# Unslop wording

AI-written interface text fails in the same predictable ways. It sells instead of tells, it cheers at the user, it hedges, it says everything in threes, and it uses words nobody says out loud ("seamless", "leverage", "elevate", "empower"). The result reads like a brochure stapled onto a tool.

Unslopping the wording keeps what each string is for and changes how it says it. Every string ends up telling the reader what this is, what happened, or what to do next, in the words they would use themselves.

**The test for every string:** would a calm colleague who knows this product say it out loud, to the person using it, in this moment? If not, rewrite it.

This skill only changes words. It does not change layout, colour, features or behaviour. Pair it with a visual unslop skill if the screen needs both.

## Run it

`/unslopwording <screen or area>`. Examples: `/unslopwording batch screen`, `/unslopwording onboarding`, `/unslopwording src/features/claims`.

1. **Find the screen and every string it shows.**
   - Locate the component(s) that render the screen and follow their imports one level down (forms, dialogs, empty states, toasts they raise).
   - Find where the text lives:
     - a message catalogue (`messages/*.json`, `locales/**`, `i18n/**`, `*.po`, `*.strings`, `*.arb`), then note the namespace(s) the screen reads (`useTranslations("x")`, `t("x.y")`, `$t`, `i18n.t`, `<FormattedMessage id>`);
     - or literals in code: JSX text, `title=`, `placeholder=`, `aria-label=`, `alt=`, `label:`, toast and error calls, constants.
   - Include the text people only see sometimes: errors, empty states, loading text, confirmation dialogs, disabled-button hints, tooltips, validation messages and success toasts. That is where slop concentrates.
   - List every locale the product ships. Every string you change, you change in all of them.

2. **Scan.** Run the scanner over the files, scoped to the screen's namespace when there is a catalogue:
   ```bash
   node <skill folder>/scripts/scan-copy.mjs <files or dirs> [--key <namespace>] [--lang en|es]
   ```
   It prints each suspicious string with where it lives and why it was flagged. It is a first pass, not a verdict. It misses tone problems and flags a few fine strings. Then read every string yourself against [references/patterns.md](references/patterns.md).

3. **Audit.** Write one line per problem: the key or file:line, the current text, and the pattern it falls into. Group by pattern so the person sees the habit, not just the instances.

4. **Decide how much to change.**
   - **Heavy slop** (hype, cheering, hedging, threes across many strings): rewrite the screen's copy as a whole, using the rules for each kind of element in [references/ui-copy.md](references/ui-copy.md).
   - **Light slop** (mostly plain with a few tells): fix only the flagged strings and leave the voice alone.
   - **Clean:** say so. Suggest at most two or three small changes, and change nothing unless the person agrees.
   - If the person asked only for an audit, stop here and show it.

5. **Rewrite.** Apply the rules below and the per-element rules. Use the facts the screen and the code already have (counts, names, statuses, what the button actually does). Never invent a fact, a number or a promise to make a sentence read better. Before/after pairs to calibrate against are in [references/examples.md](references/examples.md).

6. **Keep everything wired.**
   - Placeholders stay exactly as they are: `{count}`, `{name}`, `%s`, `{{x}}`, `$1`.
   - ICU structure stays valid: `{count, plural, one {…} other {…}}`, `select` and `=0`. Every branch is rewritten, not just `other`.
   - Rich-text tags stay with their content: `<link></link>`, `<b>`, `<mono>`.
   - Every locale gets the same change in its own natural wording, not a word-for-word translation. Keep the register each locale already uses (tú or usted, du or Sie).
   - Keys stay. If a key's meaning changes, rename it everywhere it is used, or leave the key and change only the value.
   - Search the tests, e2e specs, snapshots and stories for the old text and update them. A test that finds a button by its label breaks when the label changes.

7. **Check.**
   - Run the scanner again: nothing it flags should remain unless you can say why it is right.
   - Validate JSON and ICU syntax, and run the project's copy, lint and unit test gates.
   - Read the screen top to bottom, out loud if you can. Each string should make sense on its own, and the strings should not repeat each other.

8. **Report** a short before/after table of the strings that changed, grouped by pattern. Then list anything you left alone on purpose and any fact you need from the person (for example "is '10,000+ practices' real?").

## Core rules

**Say the thing.**
- Name the object and the action: "Delete 3 claims", not "Proceed". "Save member ID", not "Submit".
- Use the product's real nouns, the ones the screen already uses, and use one word per concept. If it is a "batch" in one place, it is a "batch" everywhere, never "group", "bundle" or "submission set".
- Prefer the specific number, name or date the screen knows: "17 of 29 ready", "Sent Dec 9", not "several items are ready".
- Prefer the plain verb: use, help, make, start, show, send, fix, add, check, change. See the swap list in [references/patterns.md](references/patterns.md#swaps).

**Don't sell.** The person already has the product. Drop hype adjectives (seamless, powerful, robust, intuitive, effortless, cutting-edge), hype verbs (unlock, supercharge, elevate, empower, transform, revolutionize, unleash), and feature puffery ("your all-in-one hub for…").

**Don't cheer, apologise or chat.** No "Oops!", "Woohoo!", "Great job!", "You're all set!", "Hang tight!", "We're so sorry for any inconvenience". No "Let's…", "Ready to…?" or "Welcome back, Sam! 👋". State what happened and what is next. A success toast says what was done: "Batch B-2026-0150 created".

**Don't hedge or pad.** Cut "simply", "just", "easily", "quickly", "please note that", "it's important to", "in order to", "at this time", "currently", "may", "might potentially", "feel free to", and "seamlessly". If something is conditional, say the condition.

**No AI sentence shapes.**
- **"Not X, it's Y" contrasts.** Say Y.
- **Triplets for rhythm.** "Fast, simple, and secure" becomes the one claim that is true and matters.
- **Em-dash punchlines.** "Your data — protected." Use a full sentence, or a comma or period.
- **Colon reveals.** "The result: zero errors." Use a sentence.
- **Rhetorical questions in headings.** "Need help?" becomes "Help". "Ready to send?" becomes "Send the batch".
- **Trailing summary clauses.** "…, making it easier than ever" or "…, ensuring a smooth experience". Delete them.

**Calm punctuation and case.**
- No exclamation marks anywhere in interface text.
- Sentence case for headings, buttons and labels.
- No period on buttons, labels, headings, tooltips or single-phrase captions. Full sentences in body text and messages keep their periods.
- No emoji in labels or headings.
- Use straight quotes and apostrophes in code-facing strings, unless the catalogue already uses typographic ones consistently.

**Errors and warnings tell the reader three things:** what happened, why (if known and useful), and what they can do now. Don't blame the user, don't joke, and never say "Something went wrong" alone. If nothing was changed, say so. That is the sentence people most want after a failure.

**Confirmations name the consequence.** The title is the question with the object ("Remove CLM-302 from this batch?"). The body says what changes and what doesn't. The confirm button repeats the verb ("Remove from batch"), never "OK", "Yes" or "Confirm".

**Length.**
- Buttons: 1–4 words.
- Headings: one line.
- Helper text and errors: one or two short sentences.
- If a string needs a third sentence, the screen probably needs a different control, not more words.

**Never cut:**
- legal or compliance wording a person put there on purpose;
- numbers and identifiers;
- warnings about losing data, money, or sending something twice;
- accessible names (`aria-label`, `alt`);
- anything the person asked to keep.

A plain-language rewrite of a safety warning must keep every fact in it.

## When a rule seems to conflict

- **The product has a real, chosen voice** (a style guide, a brand book, a playful consumer app). Keep its voice and remove only the generic AI tells inside it. Playful is fine; generic is not.
- **A word on the ban list is the domain's real term.** Keep it: "landscape" in a map app, "robust" in a statistics tool, "navigate" for actual navigation, "unlock" for a door lock. The list targets the habit, not the dictionary.
- **Regulated copy** (consent, disclosures, medical or financial statements). Do not paraphrase it. Flag it for the person instead.

## Files

- [references/patterns.md](references/patterns.md) — the slop catalogue: every pattern with examples and the fix, plus Spanish patterns and the plain-verb swap list.
- [references/ui-copy.md](references/ui-copy.md) — rules per element: buttons, headings, empty states, errors, confirmations, toasts, loading, forms, tooltips, onboarding and numbers.
- [references/examples.md](references/examples.md) — before/after rewrites to calibrate against.
- `scripts/scan-copy.mjs` — the scanner (Node 18+, no dependencies). Run `--self-test` to check that it works.
