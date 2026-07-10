/**
 * <AgendaRenderer data={AgendaData} /> — the ISOLATED agenda presentation layer.
 *
 * PURE + DATA-DRIVEN: it receives a fully-assembled `AgendaData` (see
 * src/data/agendaData.ts) and ONLY renders it. It does NOT fetch data, read the
 * Supabase client, read the active locale, or apply any business logic — all of
 * that happens upstream in the assembler. Keep it that way: this clean seam is
 * what lets a club later swap in an alternate renderer (or fork and fully
 * replace this file) without touching auth, data, or backend.
 *
 * Renders the reference 2-page A4 agenda; responsive on screen, clean on print.
 */
import type {
  AgendaData,
  AgendaSocial,
} from '@/data/agendaData'

/** Theme title with the first letter of each word in the accent color. */
function TwoToneTitle({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={className}>
      {text.split(' ').map((word, wi) => (
        <span key={wi}>
          {wi > 0 && ' '}
          <span className="text-brand-accent">{word.slice(0, 1)}</span>
          <span className="text-brand-ink">{word.slice(1)}</span>
        </span>
      ))}
    </span>
  )
}

/** QR slot — shows the uploaded image, or a labelled placeholder box. */
function Qr({ social, size = 88 }: { social: AgendaSocial; size?: number }) {
  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <div className="text-xs font-semibold text-brand">{social.label}</div>
      {social.qrImageUrl ? (
        <img src={social.qrImageUrl} alt={social.label} width={size} height={size} />
      ) : (
        <div
          className="grid place-items-center border-2 border-dashed border-brand-muted/50 text-[9px] text-brand-muted"
          style={{ width: size, height: size }}
        >
          QR
        </div>
      )}
    </div>
  )
}

function Sheet({ children }: { children: React.ReactNode }) {
  return (
    <section className="print-page bg-white text-brand-ink mx-auto w-full max-w-[820px] shadow-md print:shadow-none mb-6 print:mb-0 p-5 sm:p-8 avoid-break">
      {children}
    </section>
  )
}

function PageOne({ data }: { data: AgendaData }) {
  const { header, infoBar, program, footer } = data
  return (
    <Sheet>
      {/* Header */}
      <header className="flex items-start gap-4">
        <div className="flex flex-col items-center flex-shrink-0">
          <img src={header.logoPath} alt="logo" className="h-14 w-14" />
          <div className="text-[7px] font-bold tracking-wider text-brand mt-1 text-center leading-none">
            {header.logoTagline}
          </div>
        </div>
        <div className="flex-1 text-center min-w-0">
          <h1 className="font-heading font-extrabold text-3xl sm:text-4xl tracking-wide">
            <TwoToneTitle text={header.themeTitle} />
          </h1>
          {header.clubNameZh && (
            <div className="font-heading font-bold text-base mt-1">{header.clubNameZh}</div>
          )}
          <div className="font-heading font-bold text-sm">{header.clubNameEn}</div>
        </div>
        <div className="flex-shrink-0 text-right text-xs font-bold leading-snug">
          <div>{header.clubNoLabel}</div>
          <div>{header.sinceLabel}</div>
        </div>
      </header>

      {/* Info bar */}
      <div className="mt-3 text-xs font-semibold leading-relaxed">
        <div>{infoBar.meetingPatternLabel}</div>
        <div>{infoBar.venueLabel}</div>
        <div>{infoBar.admissionLabel}</div>
      </div>

      <div className="mt-2 flex items-center justify-between text-sm font-bold border-t border-brand-ink/20 pt-2">
        <span>{infoBar.meetingNoLabel}</span>
        <span>
          Date(Y/M/D): <span className="text-brand-accent">{infoBar.dateLabel}</span>
        </span>
      </div>
      <div className="mt-1 text-sm">
        <span className="text-brand font-bold">Theme: </span>
        <span className="font-semibold">{infoBar.theme}</span>
      </div>
      {infoBar.question && (
        <div className="text-sm">
          <span className="text-brand font-bold">Question: </span>
          <span className="font-semibold">{infoBar.question}</span>
        </div>
      )}

      {/* Program table */}
      <div className="mt-3 overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-table-head text-white text-left">
              <th className="px-2 py-1.5 font-semibold w-14">Time</th>
              <th className="px-2 py-1.5 font-semibold w-12">min.</th>
              <th className="px-2 py-1.5 font-semibold">Program</th>
              <th className="px-2 py-1.5 font-semibold">{program.currentColumnLabel}</th>
              <th className="px-2 py-1.5 font-semibold">{program.nextColumnLabel}</th>
            </tr>
          </thead>
          <tbody>
            {program.rows.map((row, i) => (
              <tr
                key={i}
                className={row.highlight ? 'bg-brand-highlight' : 'bg-white'}
                style={{ borderBottom: '1px solid rgba(0,0,0,0.12)' }}
              >
                <td className="px-2 py-1.5 align-top whitespace-nowrap">{row.time}</td>
                <td className="px-2 py-1.5 align-top whitespace-nowrap">{row.minutes}</td>
                <td className="px-2 py-1.5 align-top font-medium">{row.programLabel}</td>
                <td className="px-2 py-1.5 align-top">{row.currentAssignees}</td>
                <td className="px-2 py-1.5 align-top">{row.nextAssignees}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="mt-5 border-t border-dashed border-brand-ink/40 pt-4 flex flex-wrap items-start gap-8">
        {footer.page1Qrs.map((q) => (
          <Qr key={q.kind} social={q} />
        ))}
        <div className="flex-1 min-w-[160px]">
          <div className="text-brand font-bold text-lg">{footer.joinCta}</div>
          <div className="text-sm mt-2">{footer.joinBlurb}</div>
        </div>
      </div>
    </Sheet>
  )
}

function PageTwo({ data }: { data: AgendaData }) {
  return (
    <Sheet>
      {/* Recap */}
      {data.recap && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1 text-xs border-b border-brand-ink/30 pb-3">
          <div className="italic font-semibold text-brand sm:col-span-1">
            {data.recap.headingLabel}
          </div>
          <div className="font-bold">{data.recap.attendMembersLabel}</div>
          <div>
            <span className="font-bold">Best Speaker: </span>
            {data.recap.bestSpeaker}
          </div>
          <div>
            <span className="font-bold">Best Evaluator: </span>
            {data.recap.bestEvaluator}
          </div>
          <div>
            <span className="font-bold">Best Topics Speaker: </span>
            {data.recap.bestTopicsSpeaker}
          </div>
          <div>
            <span className="font-bold">Best Session Master: </span>
            {data.recap.bestSessionMaster}
          </div>
          <div className="font-bold">{data.recap.attendGuestsLabel}</div>
        </div>
      )}

      {/* The ENGAGING Present — this meeting's prepared speeches + purposes */}
      {data.engagingPresent && (
        <div className="mt-4 avoid-break">
          <div className="italic font-bold text-brand-accent">{data.engagingPresent.title}</div>
          <div className="mt-1 space-y-2 text-xs">
            {data.engagingPresent.speeches.map((s, i) => (
              <div key={i}>
                <div className="text-sm">
                  <span className="font-bold">{s.slotLabel}: </span>
                  <span className={s.isOpen ? 'text-brand-accent font-semibold' : 'font-semibold'}>
                    {s.speaker}
                  </span>
                  {s.project && <span className="text-brand-muted"> · {s.project}</span>}
                </div>
                {s.speechPurpose && (
                  <div className="pl-3 leading-relaxed">
                    <span className="font-semibold">Purpose: </span>
                    {s.speechPurpose}
                  </div>
                )}
                {(s.evaluator || s.evaluatorPurpose) && (
                  <div className="pl-3 leading-relaxed">
                    <span className="font-semibold">
                      Evaluator{s.evaluator ? `: ${s.evaluator}` : ''}
                    </span>
                    {s.evaluatorPurpose && <span> — {s.evaluatorPurpose}</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optional featured guest / workshop block */}
      {data.featured && (
        <div className="mt-4 avoid-break">
          <div className="italic font-bold text-brand-accent">{data.featured.eyebrow}</div>
          <div className="font-semibold mt-1">{data.featured.personLine}</div>
          <ul className="mt-2 text-xs space-y-0.5">
            {data.featured.credentials.map((c, i) => (
              <li key={i}>{c}</li>
            ))}
          </ul>
          <p className="mt-2 text-xs whitespace-pre-line leading-relaxed">
            {data.featured.description}
          </p>
        </div>
      )}

      {/* Prepared speeches */}
      <div className="mt-4 avoid-break">
        <div className="italic font-bold text-brand-accent">{data.preparedTitle}</div>
        <div className="mt-1 space-y-0.5 text-sm">
          {data.preparedSpeeches.map((s, i) => (
            <div key={i}>
              <span className="font-bold">{s.slotLabel}: </span>
              <span className={s.isOpen ? 'text-brand-accent font-semibold' : ''}>
                {s.speakerText}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Time control */}
      <div className="mt-4 avoid-break">
        <div className="bg-table-head text-white font-semibold text-sm px-2 py-1">
          {data.timeControlTitle}
        </div>
        <div className="bg-brand-highlight/40">
          {data.timeControl.map((t, i) => (
            <div key={i} className="px-2 py-1 text-xs border-b border-white/60">
              <span className="font-bold">{t.category}: </span>
              {t.detail}
            </div>
          ))}
        </div>
      </div>

      {/* Officer team */}
      <div className="mt-4 avoid-break overflow-x-auto">
        <table className="w-full border-collapse text-xs">
          <thead>
            <tr className="bg-table-head text-white">
              <th className="px-2 py-1.5 text-center font-semibold">{data.officerTeamTitle}</th>
              <th className="px-2 py-1.5 text-center font-semibold">Lead</th>
              <th className="px-2 py-1.5 text-center font-semibold">Deputy</th>
            </tr>
          </thead>
          <tbody>
            {data.officerTeam.map((o, i) => (
              <tr key={i} className={i % 2 === 0 ? 'bg-table-zebra' : 'bg-white'}>
                <td className="px-2 py-1.5 font-bold text-center">{o.roleLabel}</td>
                <td className="px-2 py-1.5 text-center">{o.lead}</td>
                <td className="px-2 py-1.5 text-center">{o.deputy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Theme wordmark */}
      <div className="mt-5 text-center">
        <span className="font-heading font-extrabold text-3xl tracking-wide">
          <TwoToneTitle text={data.themeWordmark} />
        </span>
      </div>

      {/* Socials */}
      <div className="mt-4 flex flex-wrap items-start gap-6">
        <div className="text-xs">
          <div className="font-bold">{data.socialsTitle}</div>
          <div className="mt-1 font-semibold">{data.emailLabel}</div>
        </div>
        <div className="flex gap-6">
          {data.socials.map((s) => (
            <Qr key={s.kind} social={s} size={72} />
          ))}
        </div>
      </div>

      {/* Upcoming events */}
      {data.upcomingEvents.length > 0 && (
        <div className="mt-4 avoid-break">
          <div className="italic font-bold text-brand-accent">{data.upcomingTitle}</div>
          <ul className="mt-1 text-xs space-y-0.5">
            {data.upcomingEvents.map((e, i) => (
              <li key={i}>{e.label}</li>
            ))}
          </ul>
        </div>
      )}
    </Sheet>
  )
}

export default function AgendaRenderer({ data }: { data: AgendaData }) {
  return (
    <div data-print-root>
      <PageOne data={data} />
      <PageTwo data={data} />
    </div>
  )
}
