import { FAQS } from '../../shared/faq.ts'
import { Link } from '../router/Link.tsx'
import { FaqList } from './FaqList.tsx'

export function FaqPage() {
  return (
    <div className="wrap narrow content">
      <header className="content-head">
        <p className="eyebrow">Questions and answers</p>
        <h1>Before you let a page watch you.</h1>
        <p className="lede">What PeepPage does with your camera, your files and your voice.</p>
      </header>
      <FaqList items={FAQS} />
      <p className="band-more">Still curious? <Link href="/">See how it works.</Link></p>
    </div>
  )
}
