'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { FiSearch, FiChevronDown, FiChevronRight } from 'react-icons/fi'

interface TopicInputProps {
  topic: string
  scope: string
  depth: string
  onTopicChange: (value: string) => void
  onScopeChange: (value: string) => void
  onDepthChange: (value: string) => void
  onSubmit: () => void
  isLoading: boolean
}

export default function TopicInput({
  topic,
  scope,
  depth,
  onTopicChange,
  onScopeChange,
  onDepthChange,
  onSubmit,
  isLoading,
}: TopicInputProps) {
  const [scopeExpanded, setScopeExpanded] = useState(false)

  return (
    <div className="border border-border bg-card p-6 lg:p-8 rounded-none">
      <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground mb-1">New Research</h2>
      <p className="text-sm text-muted-foreground leading-relaxed mb-6">
        Enter a topic to generate a comprehensive, professionally structured research report.
      </p>

      <div className="space-y-5">
        {/* Topic Input */}
        <div className="space-y-2">
          <Label htmlFor="topic" className="text-sm font-medium text-foreground">Research Topic</Label>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="topic"
              placeholder="Enter your research topic..."
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              className="pl-10 h-12 text-base rounded-none border-border bg-background focus:border-primary"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Scope / Context (Expandable) */}
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => setScopeExpanded(!scopeExpanded)}
            className="flex items-center gap-2 text-sm font-medium text-foreground hover:text-muted-foreground transition-colors"
          >
            {scopeExpanded ? (
              <FiChevronDown className="w-4 h-4" />
            ) : (
              <FiChevronRight className="w-4 h-4" />
            )}
            Scope & Context (optional)
          </button>
          {scopeExpanded && (
            <Textarea
              placeholder="Specify audience, focus areas, depth preferences, or specific questions to address..."
              value={scope}
              onChange={(e) => onScopeChange(e.target.value)}
              className="min-h-[100px] rounded-none border-border bg-background focus:border-primary text-sm leading-relaxed"
              disabled={isLoading}
            />
          )}
        </div>

        {/* Report Depth */}
        <div className="space-y-2">
          <Label className="text-sm font-medium text-foreground">Report Depth</Label>
          <Select value={depth} onValueChange={onDepthChange} disabled={isLoading}>
            <SelectTrigger className="w-full sm:w-64 rounded-none border-border">
              <SelectValue placeholder="Select depth" />
            </SelectTrigger>
            <SelectContent className="rounded-none">
              <SelectItem value="brief">Brief</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="comprehensive">Comprehensive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Separator className="bg-border" />

        {/* Submit Button */}
        <Button
          onClick={onSubmit}
          disabled={!topic.trim() || isLoading}
          className="w-full sm:w-auto h-12 px-8 rounded-none bg-primary text-primary-foreground font-medium text-sm tracking-wide hover:opacity-90 transition-opacity"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
              Generating Report...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <FiSearch className="w-4 h-4" />
              Generate Report
            </span>
          )}
        </Button>
      </div>
    </div>
  )
}
