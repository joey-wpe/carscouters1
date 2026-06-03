export function WarrantyCTA() {
  return (
    <div className="bg-black rounded-lg p-8 relative overflow-hidden">
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-grade-d rounded-full opacity-10" />
      <div className="flex items-start gap-6 relative">
        <div className="flex-shrink-0">
          <div className="w-16 h-16 bg-grade-d rounded-lg flex items-center justify-center">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>
        </div>
        <div className="flex-1">
          <div className="font-mono text-[10px] uppercase tracking-widest text-white/40 mb-3">
            Consider protection
          </div>
          <h3 className="font-display text-3xl text-white mb-4 leading-tight">
            Extended Warranty Coverage
          </h3>
          <p className="text-sm text-white/70 mb-6 leading-relaxed font-light max-w-xl">
            This vehicle&apos;s reliability score suggests higher repair risk. An extended warranty could protect you from unexpected costs.
          </p>
          <a
            href="#"
            className="inline-block bg-grade-d hover:bg-grade-d/90 text-white text-sm font-medium px-6 py-3 rounded-md transition-all hover:-translate-y-0.5"
          >
            Get Warranty Quotes →
          </a>
        </div>
      </div>
    </div>
  )
}
