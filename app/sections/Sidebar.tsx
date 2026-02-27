'use client'

import React from 'react'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { FiFileText, FiClock, FiPlus, FiMenu, FiX } from 'react-icons/fi'

interface SidebarProps {
  activeView: 'research' | 'history'
  onViewChange: (view: 'research' | 'history') => void
  collapsed: boolean
  onToggleCollapse: () => void
}

export default function Sidebar({ activeView, onViewChange, collapsed, onToggleCollapse }: SidebarProps) {
  return (
    <aside
      className={cn(
        'h-full border-r border-border flex flex-col transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
      style={{ background: 'hsl(var(--sidebar-background, 0 0% 96%))' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary flex items-center justify-center rounded-none">
              <FiFileText className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-foreground">ResearchFlow</span>
          </div>
        )}
        <button
          onClick={onToggleCollapse}
          className="p-2 hover:bg-muted transition-colors rounded-none text-foreground"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <FiMenu className="w-5 h-5" /> : <FiX className="w-5 h-5" />}
        </button>
      </div>

      <Separator className="bg-border" />

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        <button
          onClick={() => onViewChange('research')}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors rounded-none',
            activeView === 'research'
              ? 'bg-primary text-primary-foreground'
              : 'text-foreground hover:bg-muted'
          )}
        >
          <FiPlus className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>New Research</span>}
        </button>
        <button
          onClick={() => onViewChange('history')}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors rounded-none',
            activeView === 'history'
              ? 'bg-primary text-primary-foreground'
              : 'text-foreground hover:bg-muted'
          )}
        >
          <FiClock className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span>History</span>}
        </button>
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t border-border">
          <p className="text-xs text-muted-foreground leading-relaxed">
            Multi-agent research pipeline powered by AI.
          </p>
        </div>
      )}
    </aside>
  )
}
