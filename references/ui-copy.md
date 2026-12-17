# Rules per element

Each kind of string has one job. Write it for that job and nothing else. The examples come from different kinds of product: swap in your product's own nouns.

## Buttons and links

- **Verb plus object, in 1–4 words:** "Save address", "Send invoice", "Delete 3 files", "Export CSV", "Invite member".
- **Say what will happen, not how the person feels:** "Publish post", not "I'm ready".
- **Add the count when it changes what happens:** "Archive 1 task", "Archive 12 tasks".
- **One primary action per area.** The secondary action is a different verb, not a softer version of the same one. "Save" beside "Save and close" is fine; "Continue" beside "Next" is not.
- **Destructive actions say exactly what they destroy:** "Delete draft", not a bare "Delete" sitting next to three different things.
- **Formatting:** sentence case, no period, no emoji, no exclamation mark.
- **Links say where they go:** "Billing settings", "How refunds work". Never "Click here", "Learn more" on its own, or "here".
- **A disabled button gets a reason nearby** ("Add a payment method first"), not just a greyed-out label.

## Page titles and headings

- **Name the place or the thing:** "Orders", "Invoice INV-2041", "Notifications".
- **A heading may state the situation** when that is the point of the section: "3 payments failed".
- **No greetings, questions, slogans or exclamation marks.** One line.
- **A subtitle adds what the title can't:** a count, a date or the next step. If it repeats the title in other words, delete it.

## Body and helper text

- **One or two short sentences.** Lead with what matters to the reader now.
- **Explain why only when it changes what they'll do.**
- **"You" is the reader.** Use "we" sparingly, and only for the company doing something real ("We email you when it ships"). Avoid "our platform" and "our solution".
- **Numbers are digits**, with the same units and formats everywhere in the product.

## Empty states

1. **What would be here:** "No invoices yet."
2. **Why it's empty, if that isn't obvious:** "Invoices appear here once you bill a client."
3. **The one action that fills it, if the person can take one:** a button, "Create invoice".

No illustrations-with-jokes copy ("It's lonely in here…", "Nothing to see here 👀"). A search or filter that matches nothing says so, repeats the query, and offers "Clear filters".

## Errors and warnings

Say what happened, then what to do. Add why only if it helps the person act.

- "Your card was declined. Nothing was charged. Try another card or contact your bank."
- "The file is 48 MB. Upload files up to 25 MB."
- "Couldn't save the draft. Your changes are still here. Try again."
- "The report couldn't be generated. Try again, or contact support with code E-1042."

Rules:
- **Specific beats generic.** If the code knows the field or the limit, name it.
- **Don't blame the person** ("You entered an invalid date"). Describe the fix: "Enter a date like 31/12/2026".
- **No "Oops", "Uh-oh", "Whoops", humour or apology theatre.** One plain "Sorry" is fine for a real outage the product caused.
- **Say whether anything was saved, sent or charged.** After a failure it's the first thing people want to know.
- **Never show raw exceptions**, stack traces or third-party replies. Show a stable error code, if the product has one, for support.
- **Validation:**
  - next to the field, using the field's label: "Enter your email";
  - shown when the field is checked, not all at once on load;
  - one problem at a time per field.
- **Permissions:** say who can do it or how to get access: "Only workspace admins can change billing. Ask Sam Lee."
- **Offline and timeouts:** say what didn't happen and whether it will retry: "You're offline. Changes will sync when you reconnect."

## Confirmation dialogs

- **Title:** the question with its object: "Delete the 'Q3 plan' board?", "Cancel your subscription?"
- **Body:** what changes, what doesn't, and whether it can be undone. "The board and its 24 cards are deleted for everyone. This can't be undone." List the affected items when there are few.
- **Confirm button:** the title's verb, e.g. "Delete board", "Cancel subscription". Never "OK", "Yes", "Confirm" or "Continue".
- **Cancel button:** "Cancel", or "Keep subscription" when "Cancel" would be ambiguous. Never "No", "Never mind" or "Maybe later".
- **Ask for typed confirmation or a reason only for serious, audited actions**, and say why in the field label.

## Success messages and toasts

- **What was done, to what:** "Invoice sent to Acme Ltd", "3 tasks archived".
- **No "Success!", "Done!", "All set!", "Great!" or emoji.**
- **Link the next step if there is one** ("View invoice", "Undo"). Otherwise stop.
- **Partial success says both halves:** "11 files uploaded. 1 was too large to upload."

## Loading and progress

- **Name the work:** "Loading orders…", "Uploading 3 files…", "Generating report…".
- **For long work, say how long or what the person can do meanwhile:** "This takes about a minute. You can leave this page."
- **No "Hang tight", "Almost there", "Working our magic" or "Just a moment".**
- **The ellipsis belongs here, and only here.** It means "in progress".

## Forms

- **Labels are nouns in sentence case:** "Email", "Billing address", "Start date". No colon, no question.
- **Placeholders show a format example**, not instructions and not the label again: "name@company.com", "31/12/2026". Never put required information only in a placeholder.
- **Helper text states the rule the field enforces:** "At least 12 characters".
- **Required and optional:** mark whichever is rarer on the form, the same way everywhere.
- **The submit button names the outcome:** "Create account", "Save changes", not "Submit".

## Tooltips

- **One short phrase or sentence** that adds what the label can't.
- **Never repeat the label** ("Export: Export the data").
- **Never hide essential instructions in a tooltip.** Tooltips can't be reached on touch screens.

## Onboarding and setup

- **Each step names the task and why it's needed now:** "Connect your bank. Payments can't be matched until you do."
- **Show progress as fact:** "Step 2 of 4".
- **No "Let's get you set up!", "Welcome aboard!" or "We're so excited to have you".**
- **Don't pitch features the person already chose.**
- **Let them skip what is optional, and say so:** "Skip for now".

## Notifications, emails and push messages

- **The title or subject says what happened, to what:** "Your order #4821 has shipped", "Sam assigned you 'Fix login bug'".
- **The first line holds the fact.** Then any action, then the link.
- **No "Exciting news!", "Just a friendly reminder" or "Don't miss out!"**
- **Never include sensitive data the channel shouldn't carry:** health, financial or credential details.

## CLI and developer-facing output

- **Messages state the result or the problem and the next command:** "Config not found at ./app.toml. Run `app init` to create one."
- **No "🚀 Successfully completed!" banners.** "Built 14 pages in 2.1s" is enough.
- **Errors name the input that failed**, and exit with a non-zero code.

## Numbers, dates and status

- **One format per product** for money, dates and counts, following the locale.
- **The exact count beats "several", "many" or "some".**
- **Relative time ("2 hours ago") for recent events.** Absolute dates for anything people quote, compare or audit.
- **Status words come from the product's own states, shown the same way everywhere.** Don't call the same state "failed", "rejected" and "bounced" on different screens.
