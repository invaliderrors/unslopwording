# The slop catalogue

Patterns that make interface text read as machine-written. These lists describe habits, not banned dictionaries: one "robust" in a statistics tool is fine, while a screen where every card "seamlessly empowers" the user is not. Look for clusters, then fix each instance by saying the specific thing.

Sources this is distilled from:
- Wikipedia's "Signs of AI writing" guide (WikiProject AI Cleanup)
- Pew Research on AI-favoured words
- Juzek & Ward, "Why does ChatGPT 'delve' so much?" (COLING 2025)
- The antislop research and its ban lists (Paech et al.)
- The stop-slop and avoid-ai-speak phrase lists
- UX writing guidance from Apple's HIG, Microsoft's Windows writing style, GitLab Pajamas, Wikimedia Codex and NSW Digital

## 1. Hype verbs

unlock, unleash, supercharge, turbocharge, elevate, empower, transform, revolutionize, reimagine, redefine, harness, leverage, utilize, streamline, optimize (as a vague benefit), skyrocket, amplify, boost (as a vague benefit), maximize, unveil, embark, dive in, delve, explore (meaning "look at"), discover (meaning "see"), level up, take … to the next level.

**Fix:** use the verb for what actually happens: send, find, add, sort, export, check, fix, see, open.

| Slop | Plain |
|---|---|
| Unlock insights into your sales | See which products sold most |
| Supercharge your workflow with bulk actions | Edit many tasks at once |
| Leverage templates to streamline reports | Start a report from a template |
| Explore your dashboard | (delete — the dashboard is on screen) |

## 2. Hype adjectives and adverbs

seamless(ly), effortless(ly), powerful, robust, intuitive, innovative, cutting-edge, state-of-the-art, next-generation, world-class, best-in-class, game-changing, revolutionary, transformative, comprehensive, holistic, all-in-one, one-stop, smart (as decoration), magic(al), delightful, beautiful (about your own UI), blazing(ly) fast, lightning-fast, hassle-free, frictionless, streamlined, dynamic, vibrant, pivotal, crucial, vital, essential, key (as filler), ultimate, unparalleled, unmatched, exceptional, meticulous(ly), intricate, multifaceted, enhanced, advanced, tailored, curated, bespoke, personalized (when nothing is), actionable, valuable insights.

**Fix:** delete the adjective. If the claim matters, replace it with the fact behind it ("Saves as you type", "Exports up to 10,000 rows").

## 3. Puffery and significance

- "a testament to"
- "plays a vital / crucial / pivotal role"
- "stands as" / "serves as" (when "is" will do)
- "underscores / highlights the importance of"
- "at the heart of"
- "the cornerstone of"
- "a rich tapestry of"
- "the evolving landscape of"
- "in today's fast-paced / digital world"
- "in an era of"
- "at the intersection of"
- "a new era of"
- "your gateway to"
- "your hub for"
- "everything you need in one place"
- "designed with you in mind"
- "built for the way you work"

**Fix:** delete it, or say what the thing does in one line.

## 4. Chatbot voice inside the product

| Pattern | Examples | Fix |
|---|---|---|
| Cheering | Oops! · Uh-oh! · Whoops! · Yay! · Woohoo! · Great job! · Awesome! · Nice work! · You did it! · Perfect! · All done! 🎉 · You're all set! | State the result: "Saved", "3 invoices sent" |
| Greeting | Welcome back, Sam! 👋 · Hi there! · Hey friend · Good to see you again | Name the place or period: "Inbox", "Today" |
| Invitations | Let's get started · Let's dive in · Let's get you set up · Ready to…? · Shall we…? · Why not try…? | Name the first step: "Add your first product" |
| Over-politeness | Please · Kindly · We're sorry for any inconvenience · We apologize for the trouble · Thank you for your patience · We appreciate your understanding | Drop it. Apologise only for a real failure the product caused, once, plainly |
| Waiting chatter | Hang tight! · Sit back and relax · Working our magic · Just a moment… · Almost there! · Good things take time | "Loading orders…", "Uploading 3 files…" |
| Sycophancy and assistant tics | Certainly! · Absolutely! · Of course! · Great question! · I hope this helps · Feel free to… · Don't hesitate to… · Let me know if… · Happy to help | Delete |
| "We're excited" | We're thrilled / excited / delighted to… · We've got you covered · We've got your back | Delete, or state the change |

## 5. Hedging and padding

simply, just, easily, quickly, effortlessly, actually, basically, really, truly, very, extremely, incredibly, literally, honestly, genuinely, essentially, currently, at this time, in order to, as well as, please note that, note that, it's important to note, it's worth noting, keep in mind, be sure to, make sure to, don't forget to, you may want to, you might want to, consider, potentially, could possibly, may or may not, if needed, as needed, as appropriate, a variety of, various, a number of, several (when you know the count), in some cases, typically, generally, overall, ultimately, additionally, moreover, furthermore, notably, importantly, interestingly.

**Fix:** delete it. If the hedge carries a real condition, state the condition: "If the order hasn't shipped, …".

"Simply" and "just" also insult the reader when the thing turns out not to be simple.

## 6. AI sentence shapes

| Shape | Example | Fix |
|---|---|---|
| Negative parallelism | It's not just a list, it's your command centre · Not X, but Y · Not only… but also… · No X, no Y, just Z | Say Y: "Every task due this week" |
| Rule of three | Fast, simple, and secure · Track, manage, and optimize · Organize. Collaborate. Succeed. | Keep the one true, specific claim; drop the cadence |
| Em-dash punchline | Your data — always protected · Batches — reimagined | A plain sentence, a comma, or a period |
| Colon reveal | The result: fewer denials · Here's the thing: | A sentence: "Fewer orders are returned" |
| Rhetorical question heading | Need help? · Looking for something? · Want to learn more? · Ready to send? | A label: "Help", "Search", "Publish the post" |
| Trailing -ing summary | …, making it easier than ever · …, ensuring a smooth experience · …, empowering your team | Delete the tail |
| Copula avoidance | serves as / stands as / acts as / functions as / boasts / features (meaning "has") | "is", "has" |
| Throat-clearing | Here's what you need to know · In this section… · Below you'll find… · It turns out… | Delete; start with the content |
| Wrap-up | In summary · Overall · That's it! · And that's all there is to it | Delete |
| Vague authority | Experts agree · Studies show · Trusted by thousands · Industry-leading | A specific, checkable fact, or delete. Ask before keeping any claim you can't verify |

## 7. Generic stock UI lines

These need replacing with the specific case.

| Generic | Specific |
|---|---|
| Something went wrong | Couldn't save the draft. Your changes are still here. |
| An error occurred. Please try again later. | The payment service didn't respond. Nothing was charged. Try again in a few minutes. |
| Invalid input | Enter a date like 31/12/2026 |
| No data available / Nothing here yet / It's quiet in here… | No invoices yet. Invoices appear here once you bill a client. |
| Get started | Add your first product |
| Learn more (as a vague link) | How refunds work |
| Click here | (link the words that say where it goes) |
| Submit | Save changes · Send invoice · Create account |
| OK / Yes / Confirm (in a dialog) | The verb from the title: "Delete board" |
| Are you sure? | Delete the "Q3 plan" board? |
| Success! / Done! | Changes saved · Invoice sent |
| Loading… (for long work) | Generating report… |
| Coming soon! | (remove the control, or say when and what) |

## 8. Formatting tells

- Exclamation marks: none in interface text.
- Title Case Buttons And Headings: use sentence case.
- ALL CAPS labels with wide tracking: use sentence case.
- Emoji as icons or decoration: 👋 ✨ 🚀 🎉 ✅ 💡 🔥 ⚡ 📈.
- Badges like "New ✨", "PRO 🚀", "Beta".
- Periods on buttons and labels; ellipses for drama ("Something big is coming…").
- Bold sprinkled inside sentences; quotation marks for emphasis ("best" results).
- Curly quotes mixed with straight quotes in the same catalogue.
- Over-precise mock numbers (`$124,860.40` next to `$48,210`) or placeholder names (John Doe, Acme Inc., Lorem ipsum).

## Other languages

The same habits show up in every language, with local stock phrases. Fix them the same way: state the fact, name the action, drop the cheer and the hype. Write natively; never translate an English rewrite word for word, and keep the register (formal or informal) the locale already uses.

### Spanish (es)

The same habits, with their usual Spanish forms:

- **Cheering:** ¡Ups! · ¡Vaya! · ¡Genial! · ¡Listo! · ¡Todo listo! · ¡Bienvenido de nuevo! · ¡Hola! · ¡Felicidades!
- **Invitations:** Comencemos · Empecemos · ¡Manos a la obra! · ¿Listo para…? · Descubre · Explora
- **Hype:** potencia, impulsa, desbloquea, eleva, transforma, revoluciona, optimiza, aprovecha, sin problemas, sin esfuerzo, de forma fluida, fácilmente, rápidamente, potente, robusto, intuitivo, innovador, de vanguardia, todo en uno, mágico
- **Over-politeness:** Por favor, …; Lamentamos las molestias; Disculpe las molestias; Gracias por su paciencia
- **Generic lines:**
  - Algo salió mal → No se pudo guardar el borrador. Tus cambios siguen aquí.
  - Ha ocurrido un error → (the specific failure)
  - No hay datos disponibles → Todavía no hay facturas
  - Haz clic aquí → (link the words that say where it goes)
  - Enviar (alone) → Enviar factura
- **Typography:** opening ¡ and ¿ always pair with their closing marks, but the fix is usually to drop the exclamation entirely. Use sentence case (Spanish never title-cases headings).
- **Register:** keep the tú or usted the locale already uses throughout. Don't mix the two on one screen.

### French (fr)

- **Cheering and chat:** Oups ! · Super ! · Génial ! · Félicitations ! · Bon retour parmi nous ! · C'est parti ! · Allons-y · Vous êtes prêt ?
- **Hype:** libérez, boostez, révolutionnez, sublimez, propulsez, optimisez, en toute simplicité, sans effort, fluide, puissant, intuitif, innovant, de pointe, tout-en-un, magique
- **Over-politeness:** Veuillez nous excuser pour la gêne occasionnée · Merci de votre patience · N'hésitez pas à
- **Generic lines:** Une erreur s'est produite · Une erreur inattendue est survenue · Aucune donnée disponible · Cliquez ici
- **Typography:** French puts a (narrow) non-breaking space before `! ? : ;`. Keep it, but the fix is usually to drop the `!` itself.

### German (de)

- **Cheering and chat:** Hoppla! · Super! · Toll! · Glückwunsch! · Willkommen zurück! · Los geht's! · Bereit?
- **Hype:** entfesseln, revolutionieren, nahtlos, mühelos, leistungsstark, intuitiv, innovativ, hochmodern, All-in-One, Next-Level, optimieren (as a vague benefit), entdecken Sie
- **Over-politeness:** Wir entschuldigen uns für die Unannehmlichkeiten · Vielen Dank für Ihre Geduld · Zögern Sie nicht
- **Generic lines:** Etwas ist schiefgelaufen · Ein unerwarteter Fehler ist aufgetreten · Keine Daten verfügbar · Hier klicken
- **Register:** keep the Sie or du the product already uses. German strings run about 30% longer than English, so check that buttons still fit.

### Portuguese (pt)

- **Cheering and chat:** Ops! · Eba! · Oba! · Parabéns! · Bem-vindo de volta! · Vamos lá! · Bora começar? · Pronto para…?
- **Hype:** desbloqueie, potencialize, turbine, eleve, revolucione, transforme, sem esforço, sem complicação, de forma fluida, poderoso, intuitivo, inovador, de ponta, tudo em um, mágico
- **Over-politeness:** Pedimos desculpas pelo transtorno · Agradecemos a sua paciência · Fique à vontade para · Não hesite em
- **Generic lines:** Algo deu errado · Ocorreu um erro inesperado · Nenhum dado disponível · Clique aqui
- **Register:** pt-BR and pt-PT differ (você or tu, "tela" or "ecrã"). Write for the locale the file is for.

### Any other language

Look for the local versions of the same eight habits:
1. cheering interjections;
2. greetings;
3. "let's" invitations;
4. hype verbs and adjectives;
5. apology formulas;
6. hedging adverbs;
7. generic error and empty lines;
8. exclamation marks.

The scanner's typography checks (exclamation marks, emoji, em dashes, title case) apply in every language.

## Swaps

Plain words for common inflated ones:

| Instead of | Use |
|---|---|
| utilize, leverage | use |
| facilitate, enable | let, help |
| commence, initiate | start |
| terminate | end, stop |
| endeavor | try |
| assist | help |
| obtain, acquire | get |
| purchase | buy |
| require | need |
| sufficient | enough |
| additional | more, other |
| prior to | before |
| subsequent to | after |
| in the event that | if |
| at this point in time | now |
| due to the fact that | because |
| a large number of | many (or the number) |
| with regard to | about |
| ensure | make sure (or delete) |
| functionality | feature (or name it) |
| solution | (name the thing) |
| experience (as a noun) | (name the thing: the page, the form) |
| content | (name it: posts, files, notes) |
| insights | (name what is shown: refusal reasons, totals) |
| navigate to | go to, open |
| interact with | use, click, open |
| populate | fill in |
| retrieve | get, load |
| modify | change, edit |
| remove permanently | delete |
| proceed | continue (or the actual next verb) |
| item(s) | (the product noun: orders, tasks, files) |
