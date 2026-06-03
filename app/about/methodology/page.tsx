export const metadata = {
  title: 'Our Methodology | CarScouters',
  description: 'Learn how we collect data, evaluate vehicle reliability, and calculate our A-F reliability scores.',
}

export default function MethodologyPage() {
  return (
    <div className="bg-off-white min-h-screen">
      {/* Header */}
      <div className="bg-black relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-grade-a rounded-full opacity-10" />
        <div className="max-w-5xl mx-auto px-6 lg:px-8 py-20 relative">
          <div className="font-mono text-[10px] uppercase tracking-widest text-white/40 mb-6">
            About CarScouters
          </div>
          <h1 className="font-display text-6xl text-white mb-5 leading-none tracking-tight">
            Our Methodology
          </h1>
          <p className="text-lg text-white/70 max-w-3xl font-light">
            Data-driven insights into the real-world reliability and major repair costs of vehicles from 2010 to the present.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-6 lg:px-8 py-16">
        <div className="bg-white border border-border rounded-lg p-10 lg:p-16 shadow-soft">
          <div className="prose prose-lg max-w-none">
            {/* Introduction */}
            <p className="text-lg text-black/80 font-light leading-relaxed mb-8">
              Our platform provides data-driven insights into the real-world reliability and major repair costs of vehicles.
              To ensure our data is accurate, actionable, and reflective of actual ownership experiences, we have developed
              a rigorous methodology for gathering, structuring, and scoring vehicle issues.
            </p>

            {/* Data Collection */}
            <section className="mb-12">
              <h2 className="font-display text-3xl text-black mb-6 mt-0">Data Collection and Sources</h2>
              <p className="text-black/70 font-light leading-relaxed mb-4">
                Our database focuses exclusively on <strong>major repair issues</strong>—defined as common, well-documented
                failures that typically cost $1,000 or more to repair. We do not track routine maintenance (e.g., brake pads,
                oil changes) or minor cosmetic defects unless they lead to significant secondary damage.
              </p>
              <p className="text-black/70 font-light leading-relaxed mb-4">
                To identify these issues, we aggregate data from multiple authoritative and community-driven sources:
              </p>
              <ul className="space-y-3 text-black/70 font-light">
                <li>
                  <strong>NHTSA Complaint Data:</strong> We analyze complaint volumes submitted to the National Highway
                  Traffic Safety Administration (NHTSA) to identify widespread safety and mechanical defects.
                </li>
                <li>
                  <strong>Technical Service Bulletins (TSBs) and Recalls:</strong> Manufacturer-issued TSBs provide concrete
                  evidence of known design flaws and the official repair procedures required to address them.
                </li>
                <li>
                  <strong>Enthusiast Forums and Owner Communities:</strong> Model-specific forums (e.g., Bimmerpost, Rennlist,
                  Toyota Nation) are invaluable for identifying emerging issues before they reach the level of a formal recall,
                  as well as establishing real-world repair cost ranges.
                </li>
                <li>
                  <strong>Independent Repair Data:</strong> We cross-reference repair cost estimates with data from independent
                  mechanics and specialized repair shops to ensure our cost ranges reflect actual out-of-pocket expenses for owners.
                </li>
              </ul>
            </section>

            {/* Engine-Specific Tracking */}
            <section className="mb-12">
              <h2 className="font-display text-3xl text-black mb-6">Engine-Specific Tracking</h2>
              <p className="text-black/70 font-light leading-relaxed mb-4">
                A common flaw in many reliability ratings is grouping an entire vehicle model under a single score. For example,
                a BMW 3 Series with a reliable B58 engine will have a vastly different ownership experience than the same model
                equipped with an early N20 engine.
              </p>
              <p className="text-black/70 font-light leading-relaxed mb-4">
                To solve this, our database tracks issues at the <strong>Engine-Specific Variant</strong> level. Each vehicle
                is assigned a unique identifier that combines the make, model, generation, and specific engine variant
                (e.g., <code className="text-sm bg-black/5 px-2 py-1 rounded">lexus-is-xe30-2.0l-turbo</code> vs.
                <code className="text-sm bg-black/5 px-2 py-1 rounded ml-1">lexus-is-xe30-3.5l-v6</code>).
              </p>
              <p className="text-black/70 font-light leading-relaxed">
                When an issue is identified, it is classified by scope:
              </p>
              <ul className="space-y-2 text-black/70 font-light mt-4">
                <li>
                  <strong>Engine-Specific:</strong> Issues that only affect a particular powertrain (e.g., turbocharger failure)
                  are assigned only to that engine variant.
                </li>
                <li>
                  <strong>Shared:</strong> Issues related to chassis, suspension, transmission, or electronics that affect all
                  variants are duplicated across all applicable engine slugs.
                </li>
                <li>
                  <strong>Hybrid/EV-Specific:</strong> Issues related to high-voltage battery degradation or inverter failures
                  are assigned exclusively to hybrid or PHEV variants.
                </li>
              </ul>
            </section>

            {/* Severity Scale */}
            <section className="mb-12">
              <h2 className="font-display text-3xl text-black mb-6">The 5-Tier Severity Scale</h2>
              <p className="text-black/70 font-light leading-relaxed mb-6">
                Repair cost alone does not tell the whole story. A $1,500 head gasket failure that destroys the engine if
                ignored is fundamentally more severe than a $2,000 infotainment screen replacement. To provide a more accurate
                picture of risk, we developed a <strong>5-Tier Severity Scale</strong> that weights the financial cost of the
                repair equally with the consequence of ignoring the issue.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-black text-white">
                      <th className="text-left px-4 py-3 font-medium text-sm">Tier</th>
                      <th className="text-left px-4 py-3 font-medium text-sm">Label</th>
                      <th className="text-left px-4 py-3 font-medium text-sm">Cost Range</th>
                      <th className="text-left px-4 py-3 font-medium text-sm">Definition</th>
                      <th className="text-left px-4 py-3 font-medium text-sm">Examples</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    <tr className="border-b border-border">
                      <td className="px-4 py-4 font-mono">1</td>
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-green-50 border border-green-200 text-green-700">
                          Low
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70">$1,000 – $1,800</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        Inconvenient but not urgent; carries no risk of further mechanical damage if deferred.
                      </td>
                      <td className="px-4 py-4 text-black/60 font-light text-xs">
                        Oil filter housing leaks, minor sensor failures
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-4 font-mono">2</td>
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-yellow-50 border border-yellow-200 text-yellow-700">
                          Moderate
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70">$1,800 – $3,500</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        Should be addressed soon; may cause secondary damage or drivability issues if ignored.
                      </td>
                      <td className="px-4 py-4 text-black/60 font-light text-xs">
                        Water pump failure, boost pipe leaks
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-4 font-mono">3</td>
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-orange-50 border border-orange-200 text-orange-700">
                          High
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70">$3,500 – $6,000</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        Significant repair; causes further damage or immediate safety concerns if deferred.
                      </td>
                      <td className="px-4 py-4 text-black/60 font-light text-xs">
                        Timing chain stretch, head gasket failure
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-4 font-mono">4</td>
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-red-50 border border-red-200 text-red-700">
                          Severe
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70">$6,000 – $12,000</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        Major mechanical repair; vehicle may become undriveable; carries a risk of total loss.
                      </td>
                      <td className="px-4 py-4 text-black/60 font-light text-xs">
                        Rod bearing failure, DCT mechatronic failure
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-4 font-mono">5</td>
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-red-100 border border-red-400 text-red-900">
                          Extreme
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70">$12,000+</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        Catastrophic failure; repair cost often approaches or exceeds the total value of the vehicle.
                      </td>
                      <td className="px-4 py-4 text-black/60 font-light text-xs">
                        Full engine replacement, EV battery pack replacement
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* Prevalence Tier */}
            <section className="mb-12">
              <h2 className="font-display text-3xl text-black mb-6">The Prevalence Tier</h2>
              <p className="text-black/70 font-light leading-relaxed mb-6">
                A critical flaw in traditional reliability reporting is conflating the <em>existence</em> of an issue with
                its <em>frequency</em>. A catastrophic engine failure might be well-documented, but if it only affects 1% of
                owners, it should not carry the same weight as a transmission failure that affects 40% of owners.
              </p>
              <p className="text-black/70 font-light leading-relaxed mb-6">
                To solve this, we separate our confidence in the data from the actual frequency of the issue using a
                <strong> Prevalence Tier</strong>. This metric indicates how commonly an issue occurs in the real world,
                allowing users to distinguish between rare anomalies and chronic design flaws.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-black text-white">
                      <th className="text-left px-4 py-3 font-medium text-sm">Prevalence Tier</th>
                      <th className="text-left px-4 py-3 font-medium text-sm">Meaning</th>
                      <th className="text-left px-4 py-3 font-medium text-sm">Real-World Implication</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    <tr className="border-b border-border">
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-red-50 border border-red-200 text-red-700">
                          ◆◆◆◆◆ Very Common
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70 font-light">Chronic, widespread issue</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        Likely to affect a significant percentage of owners; buyers should expect to encounter this.
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-orange-50 border border-orange-200 text-orange-700">
                          ◆◆◆◆ Common
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70 font-light">Frequently reported</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        A known weak point of the vehicle; buyers should check if it has been addressed.
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-yellow-50 border border-yellow-200 text-yellow-700">
                          ◆◆◆ Uncommon
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70 font-light">Occasional reports</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        Happens often enough to be documented, but not a guarantee for every owner.
                      </td>
                    </tr>
                    <tr className="border-b border-border">
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-blue-50 border border-blue-200 text-blue-700">
                          ◆◆ Rare
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70 font-light">Isolated incidents</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        The issue is real and documented, but affects a very small minority of vehicles.
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-4">
                        <span className="inline-block px-2.5 py-1 rounded text-xs font-medium bg-green-50 border border-green-200 text-green-700">
                          ◆ Very Rare
                        </span>
                      </td>
                      <td className="px-4 py-4 text-black/70 font-light">Extreme outliers</td>
                      <td className="px-4 py-4 text-black/70 font-light">
                        Highly unusual failures, often related to severe neglect or extreme edge cases.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="text-black/70 font-light leading-relaxed mt-6">
                <strong>Objective Backing:</strong> Where applicable, the qualitative Prevalence Tier is backed by an objective
                <strong> NHTSA Complaint Count</strong>. This provides a concrete, citable number of reported incidents for a
                specific issue, adding a layer of verifiable data to our prevalence ratings.
              </p>
            </section>

            {/* Confidence Scoring */}
            <section className="mb-12">
              <h2 className="font-display text-3xl text-black mb-6">Confidence Scoring</h2>
              <p className="text-black/70 font-light leading-relaxed mb-4">
                Our <strong>Confidence Score</strong> (High, Medium, Low) does not reflect how often an issue happens—that is
                handled by the Prevalence Tier. Instead, the Confidence Score reflects the <strong>quality and volume of our
                research sources</strong>.
              </p>
              <ul className="space-y-3 text-black/70 font-light">
                <li>
                  <strong>High Confidence:</strong> The issue is corroborated by multiple independent sources, such as official
                  TSBs, high NHTSA complaint volumes, and widespread consensus on owner forums.
                </li>
                <li>
                  <strong>Medium Confidence:</strong> The issue is reported by owners and independent mechanics, but may lack an
                  official TSB or widespread media coverage.
                </li>
                <li>
                  <strong>Low Confidence:</strong> The issue is based on isolated reports or anecdotal evidence that requires
                  further verification.
                </li>
              </ul>
            </section>

            {/* Scoring Algorithm */}
            <section className="mb-12">
              <h2 className="font-display text-3xl text-black mb-6">The Reliability Score Algorithm</h2>
              <p className="text-black/70 font-light leading-relaxed mb-6">
                Our A-F reliability grade is calculated using a weighted scoring algorithm that starts at 100 points and applies
                penalties based on multiple factors. The final score is converted to a letter grade (A: 85-100, B: 70-84, C: 55-69,
                D: 40-54, F: 0-39).
              </p>

              <div className="bg-black/5 border border-border rounded-lg p-6 mb-6">
                <h3 className="font-display text-xl text-black mb-4">Penalty Factors</h3>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-black mb-2">1. NHTSA Recall Penalty</h4>
                    <p className="text-sm text-black/70 font-light">
                      Recalls ≤ 3: 5 points each | Recalls &gt; 3: Logarithmic scaling with diminishing returns
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-black mb-2">2. NHTSA Complaint Penalty</h4>
                    <p className="text-sm text-black/70 font-light">
                      Normalized per 10,000 units sold × 2 (capped at 20 points)
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-black mb-2">3. Issue Severity × Prevalence Penalty</h4>
                    <p className="text-sm text-black/70 font-light mb-2">
                      Each issue contributes: <code className="text-xs bg-white px-2 py-1 rounded">Confidence × Severity Weight × Prevalence Multiplier</code>
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <strong className="block mb-1">Severity Weights:</strong>
                        <ul className="space-y-1 text-black/60">
                          <li>Low (1): 0.8×</li>
                          <li>Moderate (2): 2×</li>
                          <li>High (3): 4×</li>
                          <li>Severe (4): 7×</li>
                          <li>Extreme (5): 10×</li>
                        </ul>
                      </div>
                      <div>
                        <strong className="block mb-1">Prevalence Multipliers:</strong>
                        <ul className="space-y-1 text-black/60">
                          <li>Very Rare: 0.2×</li>
                          <li>Rare: 0.4×</li>
                          <li>Uncommon: 1×</li>
                          <li>Common: 1.2×</li>
                          <li>Very Common: 1.4×</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium text-black mb-2">4. Repair Cost Adjustment</h4>
                    <p className="text-sm text-black/70 font-light">
                      Average repair cost &lt; $800: 0.85× penalty (reward) | $800-$1,500: 0.85-1.0× | $1,500-$2,500: 1.0-1.1× |
                      &gt; $2,500: 1.1-1.2× (penalty increases with cost)
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-black/70 font-light leading-relaxed">
                By separating Severity, Prevalence, Confidence, and Cost, our methodology provides a nuanced, highly accurate
                assessment of vehicle reliability that empowers buyers to make informed decisions.
              </p>
            </section>

            {/* Footer CTA */}
            <div className="bg-black text-white rounded-lg p-8 text-center">
              <h3 className="font-display text-2xl mb-3">Ready to Find Your Next Vehicle?</h3>
              <p className="text-white/70 font-light mb-6">
                Browse our reliability rankings to compare vehicles by score, budget, and category.
              </p>
              <a
                href="/rankings"
                className="inline-block bg-white hover:bg-white/90 text-black font-medium px-6 py-3 rounded-md transition-all"
              >
                View Rankings
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
