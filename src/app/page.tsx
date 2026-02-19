"use client"
import React, { useState } from "react"
import ToleranceStackup from "@/components/calculators/ToleranceStackup"
import FastenerAnalysis from "@/components/calculators/FastenerAnalysis"
import GDTBonus from "@/components/calculators/GDTBonus"
import UnitConverter from "@/components/calculators/UnitConverter"
import MaterialComparison from "@/components/calculators/MaterialComparison"
import BeamCalculator from "@/components/calculators/BeamCalculator"

const tabs = [
  { key: "stackup", label: "Tolerance Stackup", icon: "📏" },
  { key: "fastener", label: "Fastener Analysis", icon: "🔩" },
  { key: "gdt", label: "GD&T Bonus", icon: "⊕" },
  { key: "units", label: "Unit Converter", icon: "🔄" },
  { key: "materials", label: "Materials", icon: "🧪" },
  { key: "beam", label: "Beam Calculator", icon: "📐" },
]

export default function Home() {
  const [active, setActive] = useState("stackup")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-8 py-5">
          <h1 className="text-2xl font-bold tracking-tight">
            <span className="text-primary">SW</span> Engineering Calculator Suite
          </h1>
          <p className="text-sm text-muted-foreground mt-1">Mechanical engineering tools — 100% client-side</p>
        </div>
      </header>

      {/* Tab navigation */}
      <nav className="border-b border-border bg-card/30 sticky top-[73px] z-40">
        <div className="max-w-7xl mx-auto px-8">
          <div className="flex gap-1 overflow-x-auto py-2 -mb-px">
            {tabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setActive(tab.key)}
                className={`flex items-center gap-2 px-5 py-3 rounded-t-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  active === tab.key
                    ? "bg-background text-foreground border border-border border-b-background -mb-px"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-8 py-8">
        {active === "stackup" && <ToleranceStackup />}
        {active === "fastener" && <FastenerAnalysis />}
        {active === "gdt" && <GDTBonus />}
        {active === "units" && <UnitConverter />}
        {active === "materials" && <MaterialComparison />}
        {active === "beam" && <BeamCalculator />}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        <p>All calculations are client-side approximations. Always verify with official engineering references.</p>
      </footer>
    </div>
  )
}
