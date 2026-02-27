'use client'

import React from 'react'
import { cn } from '@/lib/utils'
import { FiSearch, FiList, FiFileText, FiCheck } from 'react-icons/fi'

interface ProgressStepperProps {
  currentStep: number // 0 = not started, 1 = researching, 2 = organizing, 3 = writing, 4 = complete
}

const STEPS = [
  { label: 'Researching', description: 'Gathering data and sources', icon: FiSearch },
  { label: 'Organizing', description: 'Structuring findings', icon: FiList },
  { label: 'Writing Report', description: 'Composing final document', icon: FiFileText },
]

export default function ProgressStepper({ currentStep }: ProgressStepperProps) {
  if (currentStep === 0) return null

  return (
    <div className="border border-border bg-card p-6 lg:p-8 rounded-none">
      <h3 className="font-serif text-lg font-bold tracking-tight text-foreground mb-6">Generation Progress</h3>
      <div className="space-y-4">
        {STEPS.map((step, index) => {
          const stepNum = index + 1
          const isComplete = currentStep > stepNum || currentStep === 4
          const isActive = currentStep === stepNum
          const isPending = currentStep < stepNum
          const Icon = step.icon

          return (
            <div key={step.label} className="flex items-start gap-4">
              {/* Step Indicator */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-10 h-10 flex items-center justify-center border-2 rounded-none transition-colors',
                    isComplete && 'bg-primary border-primary text-primary-foreground',
                    isActive && 'border-primary text-primary bg-background',
                    isPending && 'border-border text-muted-foreground bg-background'
                  )}
                >
                  {isComplete ? (
                    <FiCheck className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={cn(
                      'w-0.5 h-8 mt-1 transition-colors',
                      isComplete ? 'bg-primary' : 'bg-border'
                    )}
                  />
                )}
              </div>

              {/* Step Content */}
              <div className="pt-2">
                <p
                  className={cn(
                    'text-sm font-medium tracking-tight',
                    isComplete && 'text-foreground',
                    isActive && 'text-foreground',
                    isPending && 'text-muted-foreground'
                  )}
                >
                  {step.label}
                  {isActive && (
                    <span className="ml-2 inline-flex">
                      <span className="w-1 h-1 bg-primary rounded-full animate-pulse" />
                      <span className="w-1 h-1 bg-primary rounded-full animate-pulse ml-1" style={{ animationDelay: '0.2s' }} />
                      <span className="w-1 h-1 bg-primary rounded-full animate-pulse ml-1" style={{ animationDelay: '0.4s' }} />
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
              </div>
            </div>
          )
        })}
      </div>

      {currentStep === 4 && (
        <div className="mt-6 pt-4 border-t border-border">
          <p className="text-sm font-medium text-foreground flex items-center gap-2">
            <FiCheck className="w-4 h-4" />
            Report generated successfully
          </p>
        </div>
      )}
    </div>
  )
}
