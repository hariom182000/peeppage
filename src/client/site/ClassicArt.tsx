const ART = {
  column: 'M12 12h40M16 20h32M22 20v30M32 20v30M42 20v30M16 50h32M12 58h40',
  rose: 'M32 30c-6 0-9-9 0-9s12 12 0 16-18-12-6-20 28 2 20 18-30 12-32-4M32 41v19M32 52c-8 0-12-5-12-9 8 0 12 4 12 9',
  bolt: 'M38 6 18 36h12l-6 24 24-34H36z',
  pines: 'M22 10 10 34h7L8 50h28l-9-16h7zM22 50v8M45 22 36 40h5l-7 13h22l-7-13h5zM45 53v5',
  leaf: 'M14 50C10 24 28 10 54 10c0 26-14 44-40 40zM8 58c10-18 22-28 36-38',
}

export function ClassicArt({ name }: { name: keyof typeof ART }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
      <path d={ART[name]} />
    </svg>
  )
}
