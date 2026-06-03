export function NHTSAComplaintsCard({
  complaintCount,
  complaintUrl,
}: {
  complaintCount: number | null
  complaintUrl: string | null
}) {
  if (!complaintCount && !complaintUrl) {
    return null
  }

  return (
    <div className="bg-white border border-border rounded-lg p-4 shadow-soft">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="text-xs font-medium text-black/40 uppercase tracking-wider mb-1">
            NHTSA Complaints
          </h3>
          {complaintCount !== null && complaintCount > 0 ? (
            <p className="text-2xl font-bold text-black">
              {complaintCount.toLocaleString()}
            </p>
          ) : (
            <p className="text-lg text-black/60">No data</p>
          )}
        </div>
        <div className="w-10 h-10 bg-primary-blue/10 rounded-lg flex items-center justify-center flex-shrink-0">
          <svg
            className="w-5 h-5 text-primary-blue"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
        </div>
      </div>

      <p className="text-xs text-black/60 mb-3 leading-relaxed">
        Official complaints filed with the National Highway Traffic Safety Administration
      </p>

      {complaintUrl && (
        <a
          href={complaintUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-primary-blue hover:text-primary-blue-dark transition-colors"
        >
          View NHTSA Database
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
            />
          </svg>
        </a>
      )}
    </div>
  )
}
