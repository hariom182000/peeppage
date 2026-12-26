import type { Faq } from '../../shared/faq.ts'

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="faq">
      {items.map(({ id, question, answer }) => (
        <details key={id} id={id} name="faq">
          <summary><h3>{question}</h3></summary>
          <p>{answer}</p>
        </details>
      ))}
    </div>
  )
}
