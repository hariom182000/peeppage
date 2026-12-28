# PeepPage design rules

Read this before changing any screen. `pnpm run check` guards the ones marked (tested).

## Where design lives
- Colours, light and dark: `src/client/styles.css`. No new hex values in components; book covers are the exception.
- Buttons and shared controls: `src/client/ui/ui.css`.
- Header, footer, page width: `src/client/site/frame.css`.
- Home page sections and their order: `src/client/site/HomeSections.tsx`.

## Rules
- The signed-out and signed-in home pages have the same sections in the same order (tested).
  Signed-in adds the shelf; signed-out ends with the sign-up invitation.
- An action is a button. Underlined links are only for words inside a sentence, navigation and the footer.
- Warm paper, terracotta and pale gold. No green, no large dark blocks.
- Keep it clean and centred. No decoration that does not help the reader.
- Animation is short, and off when the visitor asks for reduced motion.
- The footer stays small. FAQ and stories are home page sections.
- A shelf book always opens the reading page, never a file picker (tested).
- Sample reviews are always labelled as samples.
- Sample books open in one tap, need an account, and call the model only when the reader asks (tested).
- The camera is never started before the reader has agreed (tested).
- The same voice prompt is not spoken unasked again for ten minutes, and two never play at once.
- The reading page keeps the shelf and margin beside the book; each can be hidden, and both stay uncluttered.
- Whatever comes over the page dims the rest and marks its lines, left to right. It never blocks scrolling.
- No summaries, ratings or always-on panel: every aid sends the reader back to the text.
- Anything that comes over the page uses the one glass surface (`companion/Glass.tsx`): pill for a nudge, card for reading.
