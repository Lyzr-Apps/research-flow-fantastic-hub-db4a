'use client'

import React from 'react'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'

interface Subsection {
  subheading?: string
  content?: string
}

interface Section {
  heading?: string
  content?: string
  subsections?: Subsection[]
}

interface ReportData {
  title?: string
  executive_summary?: string
  sections?: Section[]
  conclusion?: string
  recommendations?: string[]
  references?: string[]
  key_themes?: string[]
}

interface ReportDisplayProps {
  report: ReportData | null
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-serif font-semibold text-sm mt-3 mb-1 tracking-tight text-foreground">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-serif font-semibold text-base mt-3 mb-1 tracking-tight text-foreground">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-serif font-bold text-lg mt-4 mb-2 tracking-tight text-foreground">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-relaxed text-foreground">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-relaxed text-foreground">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed text-foreground">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      part
    )
  )
}

export default function ReportDisplay({ report }: ReportDisplayProps) {
  if (!report) return null

  const sections = Array.isArray(report?.sections) ? report.sections : []
  const recommendations = Array.isArray(report?.recommendations) ? report.recommendations : []
  const references = Array.isArray(report?.references) ? report.references : []
  const keyThemes = Array.isArray(report?.key_themes) ? report.key_themes : []

  return (
    <div className="border border-border bg-card rounded-none">
      <ScrollArea className="h-full max-h-[70vh]">
        <article className="p-8 lg:p-12 space-y-8">
          {/* Title */}
          {report?.title && (
            <header>
              <h1 className="font-serif text-3xl lg:text-4xl font-bold tracking-tight text-foreground leading-tight">
                {report.title}
              </h1>
            </header>
          )}

          {/* Key Themes */}
          {keyThemes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {keyThemes.map((theme, i) => (
                <Badge
                  key={i}
                  variant="secondary"
                  className="rounded-none text-xs font-medium px-3 py-1 bg-secondary text-secondary-foreground border border-border"
                >
                  {theme}
                </Badge>
              ))}
            </div>
          )}

          <Separator className="bg-border" />

          {/* Executive Summary */}
          {report?.executive_summary && (
            <section>
              <h2 className="font-serif text-xl font-bold tracking-tight text-foreground mb-3">
                Executive Summary
              </h2>
              <div className="pl-4 border-l-2 border-primary">
                {renderMarkdown(report.executive_summary)}
              </div>
            </section>
          )}

          {/* Sections */}
          {sections.map((section, sIdx) => {
            const subsections = Array.isArray(section?.subsections) ? section.subsections : []
            return (
              <section key={sIdx}>
                {section?.heading && (
                  <h2 className="font-serif text-xl font-bold tracking-tight text-foreground mb-3">
                    {section.heading}
                  </h2>
                )}
                {section?.content && (
                  <div className="mb-4">{renderMarkdown(section.content)}</div>
                )}
                {subsections.map((sub, subIdx) => (
                  <div key={subIdx} className="ml-4 mb-4 pl-4 border-l border-border">
                    {sub?.subheading && (
                      <h3 className="font-serif text-base font-semibold tracking-tight text-foreground mb-2">
                        {sub.subheading}
                      </h3>
                    )}
                    {sub?.content && renderMarkdown(sub.content)}
                  </div>
                ))}
                {sIdx < sections.length - 1 && <Separator className="bg-border mt-6" />}
              </section>
            )
          })}

          {/* Conclusion */}
          {report?.conclusion && (
            <>
              <Separator className="bg-border" />
              <section>
                <h2 className="font-serif text-xl font-bold tracking-tight text-foreground mb-3">
                  Conclusion
                </h2>
                {renderMarkdown(report.conclusion)}
              </section>
            </>
          )}

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <>
              <Separator className="bg-border" />
              <section>
                <h2 className="font-serif text-xl font-bold tracking-tight text-foreground mb-3">
                  Recommendations
                </h2>
                <ol className="space-y-2 ml-0">
                  {recommendations.map((rec, i) => (
                    <li key={i} className="flex gap-3 text-sm leading-relaxed text-foreground">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold rounded-none">
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{formatInline(rec)}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </>
          )}

          {/* References */}
          {references.length > 0 && (
            <>
              <Separator className="bg-border" />
              <section>
                <h2 className="font-serif text-xl font-bold tracking-tight text-foreground mb-3">
                  References
                </h2>
                <ul className="space-y-1">
                  {references.map((ref, i) => {
                    const isUrl = ref?.startsWith('http')
                    return (
                      <li key={i} className="text-sm text-muted-foreground leading-relaxed">
                        <span className="text-xs text-muted-foreground mr-2">[{i + 1}]</span>
                        {isUrl ? (
                          <a
                            href={ref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline hover:text-foreground transition-colors break-all"
                          >
                            {ref}
                          </a>
                        ) : (
                          formatInline(ref)
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            </>
          )}
        </article>
      </ScrollArea>
    </div>
  )
}
