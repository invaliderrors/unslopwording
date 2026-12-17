# unslopwording

An agent skill that rewrites the words on a screen so they stop sounding AI-written. The result reads like a person who knows the product wrote it.

It finds every string a screen shows: message catalogues, JSX text, labels, placeholders, toasts, errors, empty states, confirmation dialogs and aria labels. It flags AI-slop wording, then rewrites it in plain, specific language without breaking placeholders, plurals or translations.

```
/unslopwording batch screen
/unslopwording onboarding
/unslopwording src/features/settings
```

## What it catches

- **Hype:** unlock, supercharge, elevate, empower, seamless, effortless, powerful, robust, cutting-edge
- **Chatbot voice:** Oops!, Welcome back! 👋, Let's get started, You're all set!, Hang tight…, We're sorry for any inconvenience
- **Hedging and padding:** simply, just, easily, please note, it's important to, in order to
- **AI sentence shapes:**
  - "It's not just X, it's Y"
  - fast, simple, and secure triplets
  - em-dash punchlines
  - colon reveals
  - rhetorical-question headings
  - "…, making it easier than ever" tails
- **Generic stock lines:** Something went wrong, Are you sure?, Submit, OK, Learn more, Click here, No data available
- **Formatting:** exclamation marks, Title Case Buttons, emoji labels, "New ✨" badges
- **Spanish equivalents:** ¡Ups!, Algo salió mal, Comencemos, potencia, sin esfuerzo, Lamentamos las molestias

Every pattern comes with the fix, plus rules for each kind of element (buttons, headings, errors, empty states, confirmations, toasts, loading, forms, tooltips, onboarding) and before/after examples.

## Install

Clone into your agent's skills folder:

```bash
# Claude Code
git clone https://github.com/invaliderrors/unslopwording ~/.claude/skills/unslopwording

# Codex
git clone https://github.com/invaliderrors/unslopwording ~/.codex/skills/unslopwording
```

Any agent that reads `SKILL.md` skills works the same way: put the folder where it looks for skills. Agents without skill support can be pointed at `SKILL.md` directly.

## The scanner

`scripts/scan-copy.mjs` is a dependency-free Node 18+ script. The skill runs it as a first pass, and you can also run it on its own or in CI:

```bash
node scripts/scan-copy.mjs messages/en.json --key checkout     # one namespace of a catalogue
node scripts/scan-copy.mjs src/features/checkout               # string literals and JSX text in code
node scripts/scan-copy.mjs messages --lang es --json           # Spanish only, machine-readable
node scripts/scan-copy.mjs --self-test
```

It exits 1 when it flags something, unless you pass `--no-fail`. It is a first pass for a person to judge, not a verdict. Domain terms ("unlock" for a real lock, "landscape" in a map app) and house style choices are yours to keep.

## Layout

```
SKILL.md                  workflow and core rules
references/patterns.md    the slop catalogue, Spanish patterns, plain-word swaps
references/ui-copy.md     rules per UI element
references/examples.md    before/after rewrites
scripts/scan-copy.mjs     the scanner
```

## Sources

- [Wikipedia: Signs of AI writing](https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing) (WikiProject AI Cleanup)
- [Pew Research: words and punctuation favoured by AI](https://www.pewresearch.org/chart/key-words-and-punctuation-favored-by-ai-has-spiked-since-the-release-of-chatgpt)
- [Juzek & Ward, "Why does ChatGPT 'delve' so much?"](https://arxiv.org/abs/2412.11385)
- [Antislop (Paech et al.)](https://arxiv.org/abs/2510.15061) and [antislop-sampler](https://github.com/sam-paech/antislop-sampler)
- [stop-slop](https://github.com/hardikpandya/stop-slop)
- [UNSLOP-AI](https://github.com/swsarancodes/UNSLOP-AI)
- [ux-skill anti-slop ban list](https://github.com/Laith0003/ux-skill/wiki/Anti-AI-slop-ban-list.md)
- Writing guidance from [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/writing), [Microsoft](https://learn.microsoft.com/windows/apps/design/style/writing-style), [GitLab Pajamas](https://design.gitlab.com/content/ui-text), [Wikimedia Codex](https://doc.wikimedia.org/codex/latest/style-guide/writing-for-copy.html) and [NSW Digital](https://www.digital.nsw.gov.au/delivery/digital-service-toolkit/resources/writing-content/content-style-guide/microcopy)

## License

MIT
