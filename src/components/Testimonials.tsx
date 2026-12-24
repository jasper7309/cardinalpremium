const PRINCIPLES = [
  {
    number: '01',
    title: 'Made With Care',
    description: 'Thoughtfully finished everyday pieces focused on clean construction and soft hand-feel.',
  },
  {
    number: '02',
    title: 'Designed For Confidence',
    description: 'Understated silhouettes that sit smoothly underneath everything you wear.',
  },
  {
    number: '03',
    title: 'Built For Everyday Comfort',
    description: 'Breathable essentials created for steady ease from morning through evening.',
  },
];

export default function Testimonials() {
  return (
    <section className="py-24 sm:py-28 lg:py-32 bg-soft border-t border-ivory">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="max-w-3xl mx-auto text-center">
          <p className="label-uppercase text-stone mb-6">The Standard</p>

          <blockquote className="font-display text-3xl sm:text-4xl lg:text-[46px] font-normal italic text-obsidian leading-[1.18]">
            “Premium quality that you can feel from the first wear.”
          </blockquote>
        </div>

        <div className="mt-16 sm:mt-20 pt-12 sm:pt-14 border-t border-obsidian/12 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12 max-w-5xl mx-auto">
          {PRINCIPLES.map((principle) => (
            <div key={principle.number} className="text-center md:text-left space-y-3">
              <span className="block text-[11px] font-medium tracking-[0.2em] text-espresso tabular-nums">
                {principle.number}
              </span>
              <h3 className="text-xs font-medium uppercase tracking-[0.18em] text-obsidian">
                {principle.title}
              </h3>
              <p className="text-sm text-stone leading-relaxed max-w-xs mx-auto md:mx-0">
                {principle.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
