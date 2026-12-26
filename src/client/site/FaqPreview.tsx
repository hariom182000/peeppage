import { FAQS } from '../../shared/faq.ts'
import { Link } from '../router/Link.tsx'
import { Floaters } from './art/Floaters.tsx'
import { FaqList } from './FaqList.tsx'

const SHOWN = ['video', 'pdf', 'camera-optional', 'calibrate', 'scanned']

export function FaqPreview() {
  return (
    <section className="band scene" id="faq" aria-labelledby="faq-title">
      <Floaters scene="faq" />
      <div className="wrap narrow">
        <h2 id="faq-title">Questions people ask first</h2>
        <FaqList items={FAQS.filter((f) => SHOWN.includes(f.id))} />
        <p className="band-more"><Link className="btn btn-quiet" href="/faq">All questions and answers</Link></p>
      </div>
    </section>
  )
}
