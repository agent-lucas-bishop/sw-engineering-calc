"use client"
import React, { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"

interface Material {
  name: string
  category: string
  yield: number    // MPa
  uts: number      // MPa
  density: number  // g/cm³
  modulus: number  // GPa
  cte: number      // μm/m·°C
  cost: number     // $/kg relative
}

const materials: Material[] = [
  { name: "AISI 1018 (Mild Steel)", category: "Steel", yield: 370, uts: 440, density: 7.87, modulus: 205, cte: 11.5, cost: 0.8 },
  { name: "AISI 4140 (Alloy Steel)", category: "Steel", yield: 655, uts: 1020, density: 7.85, modulus: 205, cte: 11.2, cost: 1.2 },
  { name: "AISI 4340 (Hi-Strength)", category: "Steel", yield: 860, uts: 1080, density: 7.85, modulus: 205, cte: 11.2, cost: 1.8 },
  { name: "A36 (Structural)", category: "Steel", yield: 250, uts: 400, density: 7.85, modulus: 200, cte: 11.7, cost: 0.7 },
  { name: "304 Stainless", category: "Stainless", yield: 215, uts: 505, density: 8.0, modulus: 193, cte: 17.3, cost: 3.5 },
  { name: "316 Stainless", category: "Stainless", yield: 205, uts: 515, density: 8.0, modulus: 193, cte: 16.0, cost: 4.5 },
  { name: "17-4 PH Stainless", category: "Stainless", yield: 1170, uts: 1310, density: 7.78, modulus: 197, cte: 10.8, cost: 6.0 },
  { name: "6061-T6 Aluminum", category: "Aluminum", yield: 276, uts: 310, density: 2.70, modulus: 68.9, cte: 23.6, cost: 3.0 },
  { name: "7075-T6 Aluminum", category: "Aluminum", yield: 503, uts: 572, density: 2.81, modulus: 71.7, cte: 23.4, cost: 5.0 },
  { name: "2024-T3 Aluminum", category: "Aluminum", yield: 345, uts: 483, density: 2.78, modulus: 73.1, cte: 23.2, cost: 4.0 },
  { name: "Ti-6Al-4V (Grade 5)", category: "Titanium", yield: 880, uts: 950, density: 4.43, modulus: 114, cte: 8.6, cost: 25.0 },
  { name: "CP Titanium (Grade 2)", category: "Titanium", yield: 275, uts: 345, density: 4.51, modulus: 105, cte: 8.6, cost: 18.0 },
  { name: "C360 Brass", category: "Copper", yield: 124, uts: 338, density: 8.49, modulus: 97, cte: 20.5, cost: 5.0 },
  { name: "Nylon 6/6", category: "Plastic", yield: 70, uts: 85, density: 1.14, modulus: 2.9, cte: 80, cost: 4.0 },
  { name: "Delrin (POM)", category: "Plastic", yield: 65, uts: 70, density: 1.41, modulus: 3.1, cte: 110, cost: 4.5 },
  { name: "PEEK", category: "Plastic", yield: 91, uts: 100, density: 1.32, modulus: 3.5, cte: 50, cost: 80 },
  { name: "Polycarbonate", category: "Plastic", yield: 60, uts: 65, density: 1.20, modulus: 2.3, cte: 68, cost: 3.5 },
]

export default function MaterialComparison() {
  const [selected, setSelected] = useState<string[]>(["6061-T6 Aluminum", "AISI 4140 (Alloy Steel)", "Ti-6Al-4V (Grade 5)"])

  const toggle = (name: string) => {
    if (selected.includes(name)) {
      if (selected.length > 1) setSelected(selected.filter(n => n !== name))
    } else if (selected.length < 4) {
      setSelected([...selected, name])
    }
  }

  const chosen = materials.filter(m => selected.includes(m.name))
  const colors = ["#60a5fa", "#4ade80", "#f59e0b", "#f87171"]

  const maxYield = Math.max(...chosen.map(m => m.yield))
  const maxUTS = Math.max(...chosen.map(m => m.uts))
  const maxMod = Math.max(...chosen.map(m => m.modulus))

  return (
    <Card>
      <CardHeader>
        <CardTitle>Material Comparison</CardTitle>
        <CardDescription>Compare engineering materials side-by-side (select 2–4)</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Material picker */}
        <div className="flex flex-wrap gap-2 mb-8">
          {materials.map(m => (
            <button key={m.name} onClick={() => toggle(m.name)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${selected.includes(m.name) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
              {m.name}
            </button>
          ))}
        </div>

        {/* Comparison table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-4 text-muted-foreground">Property</th>
                {chosen.map((m, i) => (
                  <th key={m.name} className="text-right py-3 px-4" style={{ color: colors[i] }}>{m.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: "Yield Strength", unit: "MPa", key: "yield" as const },
                { label: "UTS", unit: "MPa", key: "uts" as const },
                { label: "Density", unit: "g/cm³", key: "density" as const },
                { label: "Elastic Modulus", unit: "GPa", key: "modulus" as const },
                { label: "CTE", unit: "μm/m·°C", key: "cte" as const },
                { label: "Relative Cost", unit: "$/kg", key: "cost" as const },
              ].map(prop => (
                <tr key={prop.label} className="border-b border-border/50">
                  <td className="py-3 px-4 text-muted-foreground">{prop.label} <span className="text-xs">({prop.unit})</span></td>
                  {chosen.map((m, i) => (
                    <td key={m.name} className="text-right py-3 px-4 font-mono" style={{ color: colors[i] }}>
                      {m[prop.key].toLocaleString()}
                    </td>
                  ))}
                </tr>
              ))}
              {/* Derived */}
              <tr className="border-b border-border/50 bg-accent/20">
                <td className="py-3 px-4 text-muted-foreground">Strength/Weight <span className="text-xs">(kN·m/kg)</span></td>
                {chosen.map((m, i) => (
                  <td key={m.name} className="text-right py-3 px-4 font-mono" style={{ color: colors[i] }}>
                    {(m.yield / (m.density * 9.81) * 10).toFixed(1)}
                  </td>
                ))}
              </tr>
              <tr className="bg-accent/20">
                <td className="py-3 px-4 text-muted-foreground">Cost Efficiency <span className="text-xs">(MPa/$)</span></td>
                {chosen.map((m, i) => (
                  <td key={m.name} className="text-right py-3 px-4 font-mono" style={{ color: colors[i] }}>
                    {(m.yield / m.cost).toFixed(0)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        {/* Bar chart comparison */}
        <div className="mt-8 space-y-6">
          <h4 className="font-semibold">Visual Comparison</h4>
          {[
            { label: "Yield Strength (MPa)", key: "yield" as const, max: maxYield },
            { label: "UTS (MPa)", key: "uts" as const, max: maxUTS },
            { label: "Elastic Modulus (GPa)", key: "modulus" as const, max: maxMod },
          ].map(chart => (
            <div key={chart.label}>
              <div className="text-sm text-muted-foreground mb-2">{chart.label}</div>
              <div className="space-y-2">
                {chosen.map((m, i) => (
                  <div key={m.name} className="flex items-center gap-3">
                    <span className="text-xs w-24 truncate" style={{ color: colors[i] }}>{m.name.split(" ")[0]}</span>
                    <div className="flex-1 h-5 rounded bg-muted overflow-hidden">
                      <div className="h-full rounded transition-all" style={{ width: `${(m[chart.key] / chart.max) * 100}%`, backgroundColor: colors[i] + "80" }} />
                    </div>
                    <span className="text-xs font-mono w-16 text-right">{m[chart.key]}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
