// Every statement here describes what the code does: change them together.
const SECTIONS = [
  ['What stays on your device', 'Your PDF files and your camera video. Eye tracking runs inside your browser. No video or picture of you is uploaded or saved.'],
  ['What your account holds', 'Your email, name, phone number, age and chosen language; for each book its title, page count, a fingerprint of the file, your place and your reading time; and the questions you ask about a passage with the answers you get, and the notes you write with the lines they quote, so you can reread them. Removing a book’s saved progress or your account deletes them.'],
  ['Camera consent', 'The camera is used only after you allow it, only on the reading page. You can withdraw this in Profile at any time and read without it.'],
  ['Reading history', 'On unless you switch it off, when first asked or in Profile: time and rereads per paragraph (by position, not text), counts of yawns, closed eyes and looking away, whether a nudge helped, and whether your eyes moved like reading. It is used to fit help to how you read. Delete it in Profile; removing a book or your account deletes it too.'],
  ['AI help', 'The paragraphs of the page you open and the two after it (to rate how hard they are and pick out hard words), questions you type or speak, the paragraph you are on, text up to your current page, words you highlight and voice replies you record are sent through our server to Sarvam AI. PeepPage does not store the page text or audio; it keeps your questions, their answers and your notes. Sarvam AI handles it under its own terms.'],
  ['Age', 'PeepPage is for people aged 18 or over.'],
  ['Deleting', 'Deleting your account in Profile removes what PeepPage holds about you.'],
]

export function PrivacyPage() {
  return (
    <div className="wrap narrow content">
      <header className="content-head">
        <p className="eyebrow">Privacy policy (draft)</p>
        <h1>What we keep, and what we never do.</h1>
        <p className="lede">This draft has not had legal review, and a contact address is still to be added.</p>
      </header>
      {SECTIONS.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
    </div>
  )
}
