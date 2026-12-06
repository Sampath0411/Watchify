const PHRASES = ['Seen it? Prove it.', 'Your list. No lies.', 'No free ticks.', 'Okay, you really watched it.', 'Call their bluff.'];

export function Marquee({ items = PHRASES }: { items?: string[] }) {
  const line = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-border py-5 md:py-8" aria-label={items.join(' · ')}>
      <div className="marquee-track">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {line.map((phrase, index) => (
              <span key={`${copy}-${index}`} className="flex items-center whitespace-nowrap">
                <span className="px-6 font-display text-[38px] italic leading-none tracking-[-0.03em] text-text md:px-10 md:text-[64px]">{phrase}</span>
                <span className="font-mono text-lg text-grey-500">✳</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
