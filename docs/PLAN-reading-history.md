# Plan: judge behaviour from history (reader × book × session)

Status: phase 1 (recording and nudge feedback) is built, plus the first two items of phase 2 (own pace, response history). The rest is not.

## Why
Every decision today uses the last few seconds and the same thresholds for everyone. A slow, careful reader
looks "stuck"; a fast one can be lost without triggering anything.

## What to store (numbers only: no video, no book text)

| Table | Key | Fields |
|---|---|---|
| `reading_sessions` | id, user, book | start, end, camera or scroll, active time, pages covered, yawns, times eyes closed, times away |
| `paragraph_reads` | session, page, paragraph | word count, time spent, times reread, help shown |
| `nudges` | session, time | kind, reason, response: **helpful / not now / ignored** |

The browser collects these and sends a summary about once a minute and when the book closes, not every frame.

## How it improves the judgement

1. **Personal pace.** Keep each reader's typical time per word (median), per book. "Struggling" becomes
   "much slower than you usually are on this book", not a fixed 400 ms a word.
2. **Personal eyes and posture.** Remember typical openness and head position within a session.
3. **Fatigue trend.** Compare the last 10 minutes with the start of the session: slower pace, more closures
   and yawns together suggest a break, one alone does not.
4. **Learn from responses.** A kind of nudge dismissed several times in a row is raised to a higher bar.
5. **Cold start.** Until there are about 5 minutes and 20 paragraphs, use today's fixed thresholds.

## Phases

| Phase | Delivers | Done when |
|---|---|---|
| 1. Record | Three tables, batching, "Was this helpful?" on nudges | A session can be replayed as numbers |
| 2. Personalise | Own pace and response history feed the gate; every decision logs the baseline used | Fewer dismissed nudges than in phase 1 |
| 3. Show it | End-of-session summary; "where you slowed down" per book; words you asked about | Readers return to it |
| 4. Tune | 5–10 real readers mark moments they wanted help; compare with what fired | We can state how often a nudge is wanted |

## Privacy, to settle before phase 1
- This is behavioural data from a camera. Ask for consent, allow "don't keep history", delete it with the
  book or account, and describe it in the FAQ and a privacy policy.
- Signup accepts age 13 and up. Data about minors may need parental consent: get advice, or require 18+.

## What the product is missing

**Needed before real users**
- Proof the nudges are right: nothing has been measured with real readers.
- A deployed backend. The public link is a front-end preview.
- Privacy policy, terms and camera consent.
- A licence decision: WebGazer is GPL-3.0.
- Rate and cost limits on the AI routes: a signed-in user can call them without limit.
- Password reset and email verification.

**Worth doing next**
- Feedback on each nudge, and a sensitivity setting (quiet / normal / keen).
- A reason to come back: session recap, saved explanations, a word list in your language.
- Check on phones and tablets; the eye tracking has not been tried there.
- Support for scanned PDFs (they have no text to read).
- Error monitoring, and automated checks for the backend.

## Suggested order
Nudge feedback → phase 1 → real-reader test → phase 2. Feedback comes first because without it there is no
way to tell whether any later change helped.
