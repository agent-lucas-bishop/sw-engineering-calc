"use client"
import React, { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"

interface UnitCategory {
  name: string
  units: { name: string; toBase: (v: number) => number; fromBase: (v: number) => number }[]
}

const categories: UnitCategory[] = [
  {
    name: "Stress / Pressure",
    units: [
      { name: "psi", toBase: v => v * 6894.757, fromBase: v => v / 6894.757 },
      { name: "MPa", toBase: v => v * 1e6, fromBase: v => v / 1e6 },
      { name: "ksi", toBase: v => v * 6894757, fromBase: v => v / 6894757 },
      { name: "bar", toBase: v => v * 1e5, fromBase: v => v / 1e5 },
      { name: "GPa", toBase: v => v * 1e9, fromBase: v => v / 1e9 },
      { name: "Pa", toBase: v => v, fromBase: v => v },
    ],
  },
  {
    name: "Length",
    units: [
      { name: "mm", toBase: v => v / 1000, fromBase: v => v * 1000 },
      { name: "in", toBase: v => v * 0.0254, fromBase: v => v / 0.0254 },
      { name: "ft", toBase: v => v * 0.3048, fromBase: v => v / 0.3048 },
      { name: "m", toBase: v => v, fromBase: v => v },
      { name: "thou/mil", toBase: v => v * 0.0000254, fromBase: v => v / 0.0000254 },
      { name: "μm", toBase: v => v * 1e-6, fromBase: v => v / 1e-6 },
      { name: "cm", toBase: v => v * 0.01, fromBase: v => v / 0.01 },
    ],
  },
  {
    name: "Force",
    units: [
      { name: "N", toBase: v => v, fromBase: v => v },
      { name: "lbf", toBase: v => v * 4.44822, fromBase: v => v / 4.44822 },
      { name: "kN", toBase: v => v * 1000, fromBase: v => v / 1000 },
      { name: "kgf", toBase: v => v * 9.80665, fromBase: v => v / 9.80665 },
      { name: "dyne", toBase: v => v * 1e-5, fromBase: v => v / 1e-5 },
    ],
  },
  {
    name: "Torque",
    units: [
      { name: "N·m", toBase: v => v, fromBase: v => v },
      { name: "ft·lb", toBase: v => v * 1.35582, fromBase: v => v / 1.35582 },
      { name: "in·lb", toBase: v => v * 0.112985, fromBase: v => v / 0.112985 },
      { name: "kgf·cm", toBase: v => v * 0.0980665, fromBase: v => v / 0.0980665 },
      { name: "N·mm", toBase: v => v * 0.001, fromBase: v => v / 0.001 },
    ],
  },
  {
    name: "Temperature",
    units: [
      { name: "°C", toBase: v => v, fromBase: v => v },
      { name: "°F", toBase: v => (v - 32) * 5 / 9, fromBase: v => v * 9 / 5 + 32 },
      { name: "K", toBase: v => v - 273.15, fromBase: v => v + 273.15 },
      { name: "°R", toBase: v => (v - 491.67) * 5 / 9, fromBase: v => v * 9 / 5 + 491.67 },
    ],
  },
  {
    name: "Moment of Inertia",
    units: [
      { name: "mm⁴", toBase: v => v, fromBase: v => v },
      { name: "cm⁴", toBase: v => v * 1e4, fromBase: v => v / 1e4 },
      { name: "in⁴", toBase: v => v * 416231.426, fromBase: v => v / 416231.426 },
      { name: "m⁴", toBase: v => v * 1e12, fromBase: v => v / 1e12 },
    ],
  },
  {
    name: "Surface Finish",
    units: [
      { name: "Ra (μm)", toBase: v => v, fromBase: v => v },
      { name: "Ra (μin)", toBase: v => v * 0.0254, fromBase: v => v / 0.0254 },
      { name: "Rz (μm)", toBase: v => v / 4, fromBase: v => v * 4 }, // approx Rz ≈ 4×Ra
      { name: "RMS (μm)", toBase: v => v * 0.9, fromBase: v => v / 0.9 }, // Ra ≈ 0.9×RMS
      { name: "RMS (μin)", toBase: v => v * 0.9 * 0.0254, fromBase: v => v / (0.9 * 0.0254) },
    ],
  },
]

export default function UnitConverter() {
  const [catIdx, setCatIdx] = useState(0)
  const [fromIdx, setFromIdx] = useState(0)
  const [value, setValue] = useState(1)

  const cat = categories[catIdx]
  const fromUnit = cat.units[fromIdx]
  const baseVal = fromUnit.toBase(value)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Unit Converter</CardTitle>
        <CardDescription>Engineering-focused unit conversions</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2 mb-8">
          {categories.map((c, i) => (
            <button key={c.name} onClick={() => { setCatIdx(i); setFromIdx(0); setValue(1) }}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${i === catIdx ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
              {c.name}
            </button>
          ))}
        </div>

        <div className="flex gap-4 items-end mb-8">
          <div className="space-y-2 flex-1">
            <label className="text-sm font-medium">Value</label>
            <Input type="number" step="any" value={value} onChange={e => setValue(parseFloat(e.target.value) || 0)} className="text-lg h-12" />
          </div>
          <div className="space-y-2 w-40">
            <label className="text-sm font-medium">From</label>
            <Select value={fromIdx} onChange={e => setFromIdx(parseInt(e.target.value))} className="h-12">
              {cat.units.map((u, i) => <option key={u.name} value={i}>{u.name}</option>)}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {cat.units.map(u => {
            const converted = u.fromBase(baseVal)
            const isFrom = u.name === fromUnit.name
            return (
              <Card key={u.name} className={`${isFrom ? "border-primary bg-primary/10" : "bg-accent/30"}`}>
                <CardContent className="p-5 flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">{u.name}</span>
                  <span className={`text-lg font-mono font-semibold ${isFrom ? "text-primary" : ""}`}>
                    {Math.abs(converted) < 0.001 || Math.abs(converted) > 1e8
                      ? converted.toExponential(4)
                      : converted.toFixed(6).replace(/\.?0+$/, "")}
                  </span>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
