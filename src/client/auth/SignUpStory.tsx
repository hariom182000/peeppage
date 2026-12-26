import { Link } from '../router/Link.tsx'
import { Brand } from '../ui/Brand.tsx'

const STEPS = [
  ['Bring a PDF', 'It is opened and kept on this device.'],
  ['Let PeepPage see your eyes', 'Allow the camera and click nine dots. The video never leaves your device.'],
  ['Read', 'Stall or drift, and a short question or a word in the margin brings you back.'],
]

export function SignUpStory() {
  return (
    <aside className="signup-story">
      <Link href="/" className="brand-link"><Brand /></Link>
      <h2>A page that <em>notices</em> you reading it.</h2>
      <ol>
        {STEPS.map(([title, text]) => (
          <li key={title}>
            <strong>{title}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ol>
      <p className="signup-fine">
        Text from pages you've read, and any voice reply, are sent for AI help.
      </p>
    </aside>
  )
}
