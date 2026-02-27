'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import { callAIAgent, type AIAgentResponse, type ArtifactFile } from '@/lib/aiAgent'
import { copyToClipboard } from '@/lib/clipboard'
import { cn } from '@/lib/utils'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

import Sidebar from './sections/Sidebar'
import TopicInput from './sections/TopicInput'
import ProgressStepper from './sections/ProgressStepper'
import ReportDisplay from './sections/ReportDisplay'

import {
  FiDownload,
  FiCopy,
  FiPlus,
  FiClock,
  FiSearch,
  FiTrash2,
  FiCheck,
  FiAlertCircle,
  FiBookOpen,
  FiChevronRight,
  FiX,
} from 'react-icons/fi'

// ── Constants ──────────────────────────────────────────────────────────────

const AGENT_ID = '69a1a6fa826ad862d4515897'
const HISTORY_KEY = 'researchflow_history'

// ── Theme ──────────────────────────────────────────────────────────────────

const THEME_VARS: React.CSSProperties & Record<string, string> = {
  '--background': '0 0% 98%',
  '--foreground': '0 0% 8%',
  '--card': '0 0% 100%',
  '--card-foreground': '0 0% 8%',
  '--primary': '0 0% 8%',
  '--primary-foreground': '0 0% 98%',
  '--secondary': '0 0% 94%',
  '--secondary-foreground': '0 0% 12%',
  '--accent': '0 80% 45%',
  '--accent-foreground': '0 0% 98%',
  '--muted': '0 0% 92%',
  '--muted-foreground': '0 0% 40%',
  '--border': '0 0% 85%',
  '--input': '0 0% 80%',
  '--ring': '0 0% 8%',
  '--radius': '0rem',
  '--sidebar-background': '0 0% 96%',
  '--sidebar-foreground': '0 0% 8%',
  '--sidebar-border': '0 0% 88%',
}

// ── Types ──────────────────────────────────────────────────────────────────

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

interface HistoryEntry {
  id: string
  topic: string
  scope: string
  depth: string
  report: ReportData
  artifacts: ArtifactFile[]
  createdAt: string
}

// ── Helpers ────────────────────────────────────────────────────────────────

function safeParseResult(result: AIAgentResponse): ReportData | null {
  try {
    let data = result?.response?.result
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data)
      } catch {
        // not valid JSON string
      }
    }
    if (data && typeof data === 'object' && data.title) {
      return data as ReportData
    }
    // Check nested text field
    if (data?.text && typeof data.text === 'string') {
      try {
        const parsed = JSON.parse(data.text)
        if (parsed && parsed.title) return parsed as ReportData
      } catch {
        // not valid JSON in text
      }
    }
    // Check message field
    if (result?.response?.message && typeof result.response.message === 'string') {
      try {
        const parsed = JSON.parse(result.response.message)
        if (parsed && parsed.title) return parsed as ReportData
      } catch {
        // not valid JSON in message
      }
    }
    return null
  } catch {
    return null
  }
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

function getHistory(): HistoryEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveHistory(entries: HistoryEntry[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries))
  } catch {
    // storage full or unavailable
  }
}

function reportToPlainText(report: ReportData): string {
  const lines: string[] = []
  if (report?.title) lines.push(report.title, '')
  if (report?.executive_summary) lines.push('Executive Summary', report.executive_summary, '')
  const sections = Array.isArray(report?.sections) ? report.sections : []
  for (const section of sections) {
    if (section?.heading) lines.push(section.heading)
    if (section?.content) lines.push(section.content)
    const subs = Array.isArray(section?.subsections) ? section.subsections : []
    for (const sub of subs) {
      if (sub?.subheading) lines.push('  ' + sub.subheading)
      if (sub?.content) lines.push('  ' + sub.content)
    }
    lines.push('')
  }
  if (report?.conclusion) lines.push('Conclusion', report.conclusion, '')
  const recs = Array.isArray(report?.recommendations) ? report.recommendations : []
  if (recs.length > 0) {
    lines.push('Recommendations')
    recs.forEach((r, i) => lines.push(`${i + 1}. ${r}`))
    lines.push('')
  }
  const refs = Array.isArray(report?.references) ? report.references : []
  if (refs.length > 0) {
    lines.push('References')
    refs.forEach((r, i) => lines.push(`[${i + 1}] ${r}`))
  }
  return lines.join('\n')
}

// ── Sample Data ────────────────────────────────────────────────────────────

const SAMPLE_REPORT: ReportData = {
  title: 'The Future of Renewable Energy: Trends, Challenges, and Opportunities',
  executive_summary:
    'This report examines the current state and future trajectory of renewable energy technologies worldwide. Global renewable energy capacity surpassed 3,000 GW in 2023, with solar and wind leading deployment. Key findings include accelerating cost reductions, emerging storage solutions, and policy frameworks driving adoption across both developed and developing nations.',
  sections: [
    {
      heading: 'Current State of Renewable Energy',
      content:
        'The renewable energy sector has experienced unprecedented growth over the past decade. Solar photovoltaic installations alone accounted for over 250 GW of new capacity in 2023, while wind energy added approximately 100 GW globally.',
      subsections: [
        {
          subheading: 'Solar Energy Developments',
          content:
            'Solar technology costs have declined by over 90% since 2010, making it the cheapest source of electricity in many regions. Perovskite solar cells and bifacial modules represent the next frontier in efficiency improvements.',
        },
        {
          subheading: 'Wind Energy Progress',
          content:
            'Offshore wind capacity is expanding rapidly, with projects exceeding 15 GW in Europe alone. Floating wind platforms are opening new areas for development in deeper waters.',
        },
      ],
    },
    {
      heading: 'Energy Storage and Grid Integration',
      content:
        'Battery storage deployment grew by 130% year-over-year in 2023. Lithium-ion remains dominant, but emerging technologies like iron-air and solid-state batteries promise longer duration storage at lower costs.',
      subsections: [
        {
          subheading: 'Battery Technologies',
          content:
            'Grid-scale battery installations reached 45 GWh of deployed capacity globally. Sodium-ion batteries are emerging as a cost-effective alternative for stationary storage applications.',
        },
      ],
    },
    {
      heading: 'Policy and Investment Landscape',
      content:
        'Global investment in renewable energy exceeded $500 billion in 2023. The US Inflation Reduction Act, EU Green Deal, and China\'s Five-Year Plan are driving unprecedented capital allocation toward clean energy infrastructure.',
      subsections: [],
    },
  ],
  conclusion:
    'Renewable energy is transitioning from alternative to mainstream energy source at an accelerating pace. The combination of favorable economics, supportive policy frameworks, and advancing technology positions renewables to supply over 60% of global electricity by 2035.',
  recommendations: [
    'Invest in grid modernization to accommodate higher shares of variable renewable generation',
    'Accelerate permitting processes for renewable energy projects to reduce development timelines',
    'Increase funding for long-duration energy storage research and deployment',
    'Develop workforce training programs to address skilled labor shortages in the clean energy sector',
    'Establish international cooperation frameworks for critical mineral supply chain security',
  ],
  references: [
    'International Renewable Energy Agency (IRENA), Renewable Capacity Statistics 2024',
    'BloombergNEF, Global Energy Transition Investment Trends 2024',
    'International Energy Agency (IEA), World Energy Outlook 2024',
    'National Renewable Energy Laboratory (NREL), Annual Technology Baseline 2024',
    'Global Wind Energy Council, Global Wind Report 2024',
  ],
  key_themes: [
    'Cost Reduction',
    'Energy Storage',
    'Grid Modernization',
    'Policy Drivers',
    'Technology Innovation',
  ],
}

// ── ErrorBoundary ──────────────────────────────────────────────────────────

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-none text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ── History Panel ──────────────────────────────────────────────────────────

function HistoryPanel({
  history,
  onSelect,
  onDelete,
  onNewResearch,
}: {
  history: HistoryEntry[]
  onSelect: (entry: HistoryEntry) => void
  onDelete: (id: string) => void
  onNewResearch: () => void
}) {
  const [searchQuery, setSearchQuery] = useState('')

  const filtered = history.filter((entry) => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return (
      (entry?.topic ?? '').toLowerCase().includes(q) ||
      (entry?.report?.title ?? '').toLowerCase().includes(q)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">Research History</h2>
      </div>

      {history.length > 0 && (
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by topic or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 rounded-none border-border bg-background"
          />
        </div>
      )}

      {history.length === 0 ? (
        <div className="border border-border bg-card p-12 rounded-none text-center">
          <FiBookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-serif text-lg font-bold tracking-tight text-foreground mb-2">
            No research yet
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-6 max-w-sm mx-auto">
            Start your first research project to build your library of reports.
          </p>
          <Button onClick={onNewResearch} className="rounded-none bg-primary text-primary-foreground">
            <FiPlus className="w-4 h-4 mr-2" />
            Start New Research
          </Button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-border bg-card p-8 rounded-none text-center">
          <p className="text-sm text-muted-foreground">No results matching &quot;{searchQuery}&quot;</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => {
            const dateStr = entry?.createdAt
              ? new Date(entry.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Unknown date'
            return (
              <div
                key={entry.id}
                className="border border-border bg-card p-5 rounded-none hover:border-foreground transition-colors group cursor-pointer"
                onClick={() => onSelect(entry)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-base font-bold tracking-tight text-foreground truncate">
                      {entry?.report?.title ?? entry?.topic ?? 'Untitled'}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                      <FiClock className="w-3 h-3" />
                      {dateStr}
                      {entry?.depth && (
                        <Badge variant="secondary" className="rounded-none text-xs px-2 py-0 border border-border">
                          {entry.depth}
                        </Badge>
                      )}
                    </p>
                    {entry?.report?.executive_summary && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                        {entry.report.executive_summary.slice(0, 200)}
                        {entry.report.executive_summary.length > 200 ? '...' : ''}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onDelete(entry.id)
                      }}
                      className="p-2 text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Delete"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                    <FiChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ── Agent Status ───────────────────────────────────────────────────────────

function AgentStatus({ isActive }: { isActive: boolean }) {
  const agents = [
    { name: 'Research Coordinator', role: 'Orchestrates the pipeline', id: AGENT_ID },
    { name: 'Research Agent', role: 'Web research & data gathering', id: '69a1a6e478bb4ecc77c12e8e' },
    { name: 'Summarizer Agent', role: 'Structures & refines findings', id: '69a1a6e494f34c9b935dc4a0' },
    { name: 'Report Agent', role: 'Writes professional report', id: '69a1a6e4fcc35a3ce8368672' },
  ]

  return (
    <div className="border border-border bg-card p-5 rounded-none">
      <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground mb-3">
        Agent Pipeline
      </h3>
      <div className="space-y-2">
        {agents.map((agent) => (
          <div key={agent.id} className="flex items-center gap-3 text-sm">
            <span
              className={cn(
                'w-2 h-2 rounded-full flex-shrink-0',
                isActive && agent.id === AGENT_ID ? 'bg-green-500 animate-pulse' : isActive ? 'bg-yellow-500' : 'bg-muted-foreground'
              )}
            />
            <span className="font-medium text-foreground truncate">{agent.name}</span>
            <span className="text-xs text-muted-foreground hidden sm:inline truncate">{agent.role}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Main Page ──────────────────────────────────────────────────────────────

export default function Page() {
  // Navigation
  const [activeView, setActiveView] = useState<'research' | 'history'>('research')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Input state
  const [topic, setTopic] = useState('')
  const [scope, setScope] = useState('')
  const [depth, setDepth] = useState('standard')

  // Generation state
  const [isLoading, setIsLoading] = useState(false)
  const [progressStep, setProgressStep] = useState(0)
  const [error, setError] = useState<string | null>(null)

  // Report state
  const [report, setReport] = useState<ReportData | null>(null)
  const [artifacts, setArtifacts] = useState<ArtifactFile[]>([])

  // History state
  const [history, setHistory] = useState<HistoryEntry[]>([])

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Copy status
  const [copied, setCopied] = useState(false)

  // Active agent tracking
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Timer ref for progress steps
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null)
  const progressTimer2Ref = useRef<NodeJS.Timeout | null>(null)

  // Load history from localStorage
  useEffect(() => {
    setHistory(getHistory())
  }, [])

  // Handle sample data toggle
  useEffect(() => {
    if (showSampleData) {
      setReport(SAMPLE_REPORT)
      setTopic('The Future of Renewable Energy')
      setScope('Focus on solar, wind, and storage technologies. Audience: energy policy makers.')
      setDepth('comprehensive')
      setProgressStep(4)
    } else {
      if (report === SAMPLE_REPORT) {
        setReport(null)
        setTopic('')
        setScope('')
        setDepth('standard')
        setProgressStep(0)
      }
    }
  }, [showSampleData])

  const handleGenerate = useCallback(async () => {
    if (!topic.trim()) return

    setIsLoading(true)
    setError(null)
    setReport(null)
    setArtifacts([])
    setProgressStep(1)
    setActiveAgentId(AGENT_ID)

    // Simulate progress steps
    progressTimerRef.current = setTimeout(() => {
      setProgressStep(2)
    }, 10000)
    progressTimer2Ref.current = setTimeout(() => {
      setProgressStep(3)
    }, 30000)

    const message = `Research Topic: ${topic.trim()}${scope.trim() ? `\nScope/Context: ${scope.trim()}` : ''}${depth ? `\nReport Depth: ${depth}` : ''}\n\nPlease conduct thorough research on this topic and generate a comprehensive, professional report.`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      // Clear progress timers
      if (progressTimerRef.current) clearTimeout(progressTimerRef.current)
      if (progressTimer2Ref.current) clearTimeout(progressTimer2Ref.current)

      if (result?.success) {
        const parsed = safeParseResult(result)
        if (parsed) {
          setReport(parsed)
          setProgressStep(4)

          // Extract artifacts
          const files = Array.isArray(result?.module_outputs?.artifact_files)
            ? result.module_outputs!.artifact_files
            : []
          setArtifacts(files)

          // Save to history
          const entry: HistoryEntry = {
            id: generateId(),
            topic: topic.trim(),
            scope: scope.trim(),
            depth,
            report: parsed,
            artifacts: files,
            createdAt: new Date().toISOString(),
          }
          const updated = [entry, ...getHistory()]
          saveHistory(updated)
          setHistory(updated)
        } else {
          setError('Unable to parse the research report. The agent returned an unexpected format.')
          setProgressStep(0)
        }
      } else {
        setError(result?.error ?? 'An error occurred while generating the report. Please try again.')
        setProgressStep(0)
      }
    } catch (err) {
      if (progressTimerRef.current) clearTimeout(progressTimerRef.current)
      if (progressTimer2Ref.current) clearTimeout(progressTimer2Ref.current)
      setError('Network error. Please check your connection and try again.')
      setProgressStep(0)
    } finally {
      setIsLoading(false)
      setActiveAgentId(null)
    }
  }, [topic, scope, depth])

  const handleCopyReport = useCallback(async () => {
    if (!report) return
    const text = reportToPlainText(report)
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }, [report])

  const handleNewResearch = useCallback(() => {
    setReport(null)
    setArtifacts([])
    setTopic('')
    setScope('')
    setDepth('standard')
    setProgressStep(0)
    setError(null)
    setShowSampleData(false)
    setActiveView('research')
  }, [])

  const handleSelectHistory = useCallback((entry: HistoryEntry) => {
    setReport(entry.report)
    setArtifacts(Array.isArray(entry.artifacts) ? entry.artifacts : [])
    setTopic(entry.topic ?? '')
    setScope(entry.scope ?? '')
    setDepth(entry.depth ?? 'standard')
    setProgressStep(4)
    setError(null)
    setShowSampleData(false)
    setActiveView('research')
  }, [])

  const handleDeleteHistory = useCallback(
    (id: string) => {
      const updated = history.filter((e) => e.id !== id)
      saveHistory(updated)
      setHistory(updated)
    },
    [history]
  )

  return (
    <ErrorBoundary>
      <div style={THEME_VARS} className="min-h-screen bg-background text-foreground font-sans">
        <div className="flex h-screen overflow-hidden">
          {/* Sidebar */}
          <Sidebar
            activeView={activeView}
            onViewChange={setActiveView}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          />

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto">
            {/* Top Bar */}
            <header className="sticky top-0 z-10 bg-background border-b border-border px-6 lg:px-8 py-4 flex items-center justify-between">
              <div>
                <h1 className="font-serif text-lg font-bold tracking-tight text-foreground">
                  {activeView === 'research' ? 'New Research' : 'Research History'}
                </h1>
              </div>
              <div className="flex items-center gap-3">
                <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                  Sample Data
                </Label>
                <Switch
                  id="sample-toggle"
                  checked={showSampleData}
                  onCheckedChange={setShowSampleData}
                  className="data-[state=checked]:bg-primary"
                />
              </div>
            </header>

            <div className="p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
              {activeView === 'research' ? (
                <>
                  {/* Topic Input */}
                  <TopicInput
                    topic={topic}
                    scope={scope}
                    depth={depth}
                    onTopicChange={setTopic}
                    onScopeChange={setScope}
                    onDepthChange={setDepth}
                    onSubmit={handleGenerate}
                    isLoading={isLoading}
                  />

                  {/* Error Display */}
                  {error && (
                    <div className="border border-red-300 bg-red-50 p-4 rounded-none flex items-start gap-3">
                      <FiAlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-800">Generation Failed</p>
                        <p className="text-sm text-red-700 mt-1">{error}</p>
                      </div>
                      <button onClick={() => setError(null)} className="ml-auto flex-shrink-0 p-1 text-red-400 hover:text-red-600">
                        <FiX className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  {/* Progress Stepper */}
                  {(isLoading || (progressStep > 0 && progressStep < 4)) && (
                    <ProgressStepper currentStep={progressStep} />
                  )}

                  {/* Report Display */}
                  {report && <ReportDisplay report={report} />}

                  {/* Action Bar */}
                  {report && (
                    <div className="border border-border bg-card p-4 rounded-none flex flex-wrap items-center gap-3">
                      {/* Download buttons for artifacts */}
                      {artifacts.length > 0 &&
                        artifacts.map((file, i) => (
                          <a
                            key={i}
                            href={file?.file_url ?? '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            download
                            className={cn(
                              'inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-border bg-background text-foreground hover:bg-muted transition-colors rounded-none',
                              !file?.file_url && 'pointer-events-none opacity-50'
                            )}
                          >
                            <FiDownload className="w-4 h-4" />
                            {file?.name ?? `Download ${file?.format_type ?? 'File'}`}
                          </a>
                        ))}

                      {/* Copy button */}
                      <Button
                        variant="outline"
                        onClick={handleCopyReport}
                        className="rounded-none border-border"
                      >
                        {copied ? (
                          <>
                            <FiCheck className="w-4 h-4 mr-2" />
                            Copied
                          </>
                        ) : (
                          <>
                            <FiCopy className="w-4 h-4 mr-2" />
                            Copy Report
                          </>
                        )}
                      </Button>

                      {/* New Research */}
                      <Button
                        onClick={handleNewResearch}
                        className="rounded-none bg-primary text-primary-foreground ml-auto"
                      >
                        <FiPlus className="w-4 h-4 mr-2" />
                        New Research
                      </Button>
                    </div>
                  )}

                  {/* Agent Status */}
                  <AgentStatus isActive={isLoading} />
                </>
              ) : (
                /* History View */
                <HistoryPanel
                  history={history}
                  onSelect={handleSelectHistory}
                  onDelete={handleDeleteHistory}
                  onNewResearch={handleNewResearch}
                />
              )}
            </div>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
