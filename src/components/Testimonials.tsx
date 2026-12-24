const PILLARS = [
  { number: '01', text: 'Made with care.' },
  { number: '02', text: 'Designed for confidence.' },
  { number: '03', text: 'Trusted for comfort.' },
];

export default function Testimonials() {
  return (
    <section className="py-20 sm:py-24 lg:py-28 bg-soft border-t border-ivory">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="max-w-4xl mx-auto text-center">
          <p className="label-uppercase text-stone mb-8">The Standard</p>

          <blockquote className="font-display text-3xl sm:text-4xl lg:text-[44px] font-normal italic text-obsidian leading-[1.2]">
            “Premium quality that you can feel from the first wear.”
          </blockquote>
        </div>

        <div className="mt-16 pt-12 border-t border-obsidian/10 grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 max-w-4xl mx-auto text-center">
          {PILLARS.map((pillar) => (
            <div key={pillar.number} className="space-y-2">
              <span className="text-[11px] font-medium tracking-[0.18em] text-espresso">
                {pillar.number}
              </span>
              <p className="text-sm sm:text-base font-medium text-obsidian tracking-wide">
                {pillar.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
