# Rules per element

Each kind of string has one job. Write it for that job and nothing else.

## Buttons and links

- **Verb plus object, in 1–4 words:** "Save member ID", "Send 17 claims", "Remove from batch", "Export CSV".
- **Say what will happen, not what the user is doing:** "Create batch", not "I'm done".
- Add the count when it changes what happens: "Send 1 claim" or "Send 17 claims".
- One primary action per area. The secondary action is a different verb, not a softer version of the same one ("Save" beside "Save and close" is fine; "Continue" beside "Next" is not).
- Destructive actions say exactly what they destroy: "Delete draft", not "Delete" next to three different things.
- Use sentence case, with no period, emoji or exclamation mark.
- **Links say where they go:** "Open the payer directory", "How batches are numbered". Never "Click here", "Learn more" alone, or "here".
- A disabled button gets a reason nearby ("Fix the member ID first"), not just a greyed-out label.

## Page titles and headings

- Name the place or the thing: "Claims", "Batch B-2026-0149", "Member ID".
- A heading may state the situation when that is the point of the section: "29 claims didn't go through".
- No greetings, questions, slogans or exclamation marks. One line.
- A subtitle adds what the title can't: a count, a date, the next step. If it repeats the title in other words, delete it.

## Body text and helper text

- One or two short sentences. Lead with what matters to the reader now.
- Explain why only when it changes what they will do.
- Use "you" for the reader. Use "we" sparingly, and only for the company doing something real ("We email you when it's sent"). Avoid "our platform".
- Write numbers as digits, with the units the product uses everywhere.

## Empty states

1. What would be here: "No claims are waiting to be sent."
2. Why it is empty, if that is not obvious: "Claims appear here once their coding is approved."
3. The one action that fills it, if the person can take one: a button "Approve coding".

No illustrations-with-jokes copy ("It's lonely in here…", "Nothing to see here 👀"). A filter that matches nothing says so and offers "Clear filters".

## Errors and warnings

Say what happened, then what to do. Add why only if it helps them act.

- "The batch couldn't be created. Nothing has been changed. Try again, or contact support with code E-1042."
- "The clearinghouse refused the member ID because it has a ` in it. Remove it and send again."

Rules:
- Specific beats generic. If the code knows the field, name the field.
- Don't blame the user ("You entered an invalid date"). Describe the fix ("Enter a date like 12/31/2026").
- No "Oops", "Uh-oh", "Whoops", humour or apology theatre. One plain "Sorry" is fine only for a real outage the product caused.
- Say whether anything was saved, sent or charged. After a failure that is the first thing people want to know.
- Never show a raw exception, stack trace or vendor reply to an end user. Show the stable error code if the product has one, for support.
- **Validation messages:**
  - Sit next to the field.
  - Use the field's own label: "Enter the member ID".
  - Appear when the field is checked, not all at once on load.

## Confirmation dialogs

- **Title:** the question, with its object. "Make a new batch with 17 claims?", "Remove CLM-302 from this batch?"
- **Body:** what changes, what doesn't, and whether it can be undone. "They leave batch B-2026-0149 and go into a new batch, which opens ready to send. Nothing is sent until you send it." List the affected items if there are few.
- **Confirm button:** the title's verb ("Make the batch", "Remove from batch"). Never "OK", "Yes", "Confirm" or "Continue".
- **Cancel:** "Cancel". Never "No", "Never mind" or "Maybe later".
- Ask for a typed reason only when the action is audited, and say why in the field label.

## Success messages and toasts

- What was done, with the object: "Member ID saved", "17 claims moved to B-2026-0150".
- No "Success!", "Done!", "All set!", "Great!" or emoji.
- If there is a next step, the toast links to it ("Open batch"). Otherwise it says nothing more.
- Partial success says both halves: "16 claims moved. 1 stayed in B-2026-0149 because it isn't ready."

## Loading and progress

- Name the work: "Loading claims…", "Sending 17 claims…", "Reading the payer list…".
- For long work, say what the person can do meanwhile, or how long it takes, if known.
- No "Hang tight", "Almost there", "Working our magic" or "Just a moment".
- The ellipsis is fine here, and only here: it means "in progress".

## Forms

- **Labels** are nouns in sentence case: "Member ID", "Date of service". No colon, no question.
- **Placeholders** show a format example, not instructions and not the label again: "12/31/2026", "W123456789". Never put required information only in a placeholder.
- **Helper text** under a field says the rule the field enforces: "Letters and numbers only, as printed on the card."
- **Required and optional:** mark whichever is rarer on the form, and do it consistently.
- **The submit button** names the outcome: "Save coverage", not "Submit".

## Tooltips

- One short phrase or sentence that adds information the label lacks.
- Never repeat the label ("Export — Export the data").
- Never hide essential instructions in a tooltip; they are unreachable on touch.

## Onboarding and setup

- Each step names the task and why it's needed now: "Connect the clearinghouse. Claims can't be sent until it is."
- Show progress as fact: "Step 2 of 4".
- No "Let's get you set up!", "Welcome aboard!", "We're so excited to have you".
- Don't pitch features the person already chose.

## Notifications and emails sent by the product

- The subject or title says what happened and to what: "Batch B-2026-0150 was sent".
- The first line holds the fact. Then any action, then the link.
- Include no PHI or personal data the channel shouldn't carry.

## Numbers, dates and status

- Use one format per screen for money, dates and counts.
- Prefer the exact count to "several", "many" or "some".
- **Relative time** ("2 hours ago") for recent events. **Absolute dates** for anything a person will quote or compare.
- **Status words** come from the product's own state names, shown consistently. Don't paraphrase "RETURNED" as "bounced", "failed" and "rejected" on different screens.
