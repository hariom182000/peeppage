// The questions readers see on the home page and /faq, and search engines read as FAQPage data.
// Every answer describes what the code does: change them together.
export type Faq = { id: string; question: string; answer: string }

export const FAQS: Faq[] = [
  {
    id: 'what',
    question: 'What is PeepPage?',
    answer:
      'A PDF reader that uses your webcam to estimate where on the page you are looking. When you seem ' +
      'stuck or distracted it can ask a short check-in question, or put the meaning of a word beside the page.',
  },
  {
    id: 'history',
    question: 'Do you keep a history of how I read?',
    answer:
      'Yes, unless you switch it off when asked or later in Profile. It holds numbers such as time and rereads per paragraph, yawns, closed eyes ' +
      'and whether a nudge helped, never book text or video. You can delete it in Profile.',
  },
  {
    id: 'video',
    question: 'Does my camera video leave my device?',
    answer:
      'No. Video is processed inside your browser and is never uploaded or saved. The camera runs only on ' +
      'the reading page and switches off when you go anywhere else.',
  },
  {
    id: 'pdf',
    question: 'Is my PDF uploaded?',
    answer:
      'No. The file stays in this browser on this device. Your account stores the file name as the book ' +
      "title, a fingerprint of the file, its page count, your place in it and your reading time. Some of the " +
      'text you have read is sent for AI help, as described below.',
  },
  {
    id: 'sent',
    question: 'What is sent for AI help?',
    answer:
      'When you open a page, its paragraphs are sent through our server to Sarvam AI to rate how hard they ' +
      'are and pick out hard words. A question you ask is sent too. When to step in is decided in your browser. ' +
      'For a check-in or word help, Sarvam AI also receives text from the pages up to the one you are on, ' +
      'never later pages, and any word you highlighted. If you answer by voice, the recording is sent to ' +
      'Sarvam AI to be written down. PeepPage does not store that text or audio; Sarvam AI handles it under ' +
      'its own terms.',
  },
  {
    id: 'camera-optional',
    question: 'Do I have to use the camera?',
    answer:
      'No. Choose "Read without eye tracking" or refuse the camera permission, and PeepPage follows your ' +
      'scroll position instead. That is a rougher signal than your gaze.',
  },
  {
    id: 'calibrate',
    question: 'Why am I asked to calibrate?',
    answer:
      'You look at nine dots and click each one three times so the tracker learns your eyes. Calibration is ' +
      'kept for your current session only, so reloading the page or signing out means doing it again. It is ' +
      'an estimate, and you can recalibrate at any time.',
  },
  {
    id: 'quiet',
    question: 'Can I stop it interrupting me?',
    answer:
      'Yes. In the side panel, "Pause interruptions" stops automatic check-ins and "Mute voice" silences ' +
      'spoken questions. Any single check-in can be dismissed with "Not now".',
  },
  {
    id: 'microphone',
    question: 'Do I need a microphone?',
    answer:
      'Only to answer a check-in by voice. The microphone opens when you press "Answer by voice" and ' +
      'closes when the recording ends.',
  },
  {
    id: 'scanned',
    question: 'Do scanned PDFs work?',
    answer:
      'You can read them, but a scanned page is a picture with no selectable text, so check-ins and word ' +
      'help are unavailable on it.',
  },
  {
    id: 'devices',
    question: 'Can I carry on from another device?',
    answer:
      'Your place and reading time are saved to your account. The file is not, so add the same PDF on the ' +
      'other device and it opens where you left off.',
  },
  {
    id: 'delete',
    question: 'How do I remove a book or delete my account?',
    answer:
      'In "My library", Remove lets you delete the file from the device, the saved progress from your ' +
      'account, or both. "Profile" has a delete account option that removes your details, progress and ' +
      'stories from our server.',
  },
]
