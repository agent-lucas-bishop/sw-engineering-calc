"use client"
import React, { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"

const BOLT_DATA: Record<string, { d: number; pitch: number; At: number }> = {
  "M3": { d: 3, pitch: 0.5, At: 5.03 },
  "M4": { d: 4, pitch: 0.7, At: 8.78 },
  "M5": { d: 5, pitch: 0.8, At: 14.2 },
  "M6": { d: 6, pitch: 1.0, At: 20.1 },
  "M8": { d: 8, pitch: 1.25, At: 36.6 },
  "M10": { d: 10, pitch: 1.5, At: 58.0 },
  "M12": { d: 12, pitch: 1.75, At: 84.3 },
  "M16": { d: 16, pitch: 2.0, At: 157 },
  "M20": { d: 20, pitch: 2.5, At: 245 },
  "M24": { d: 24, pitch: 3.0, At: 353 },
  "#6-32": { d: 3.505, pitch: 0.794, At: 5.61 },
  "#8-32": { d: 4.166, pitch: 0.794, At: 8.55 },
  "#10-24": { d: 4.826, pitch: 1.058, At: 10.6 },
  "#10-32": { d: 4.826, pitch: 0.794, At: 12.7 },
  "1/4-20": { d: 6.35, pitch: 1.27, At: 20.5 },
  "1/4-28": { d: 6.35, pitch: 0.907, At: 23.5 },
  "5/16-18": { d: 7.938, pitch: 1.411, At: 33.0 },
  "3/8-16": { d: 9.525, pitch: 1.588, At: 49.0 },
  "1/2-13": { d: 12.7, pitch: 1.954, At: 92.0 },
  "5/8-11": { d: 15.875, pitch: 2.309, At: 145 },
  "3/4-10": { d: 19.05, pitch: 2.54, At: 216 },
}

export default function FastenerAnalysis() {
  const [tab, setTab] = useState<"preload" | "strip" | "pattern">("preload")
  const [torque, setTorque] = useState(25)
  const [torqueUnit, setTorqueUnit] = useState<"Nm" | "ftlb" | "inlb">("Nm")
  const [kFactor, setKFactor] = useState(0.2)
  const [boltSize, setBoltSize] = useState("M8")

  // Thread strip
  const [stripMaterial, setStripMaterial] = useState<"steel" | "aluminum" | "cast-iron">("steel")
  const [clampForceNeeded, setClampForceNeeded] = useState(10000)

  // Bolt circle
  const [bcd, setBcd] = useState(100)
  const [numBolts, setNumBolts] = useState(6)

  const bolt = BOLT_DATA[boltSize] || BOLT_DATA["M8"]

  // Convert torque to N·m
  const torqueNm = torqueUnit === "Nm" ? torque : torqueUnit === "ftlb" ? torque * 1.3558 : torque * 0.11298

  // Preload: F = T / (K * d)
  const preloadN = torqueNm * 1000 / (kFactor * bolt.d)
  const preloadLbf = preloadN * 0.2248
  const stressMPa = preloadN / bolt.At

  // Thread stripping: Le = F / (π * d * 0.5 * Su)
  const suMap = { steel: 400, aluminum: 200, "cast-iron": 250 }
  const su = suMap[stripMaterial]
  const engagementLength = clampForceNeeded / (Math.PI * bolt.d * 0.5 * su)
  const engagementDiameters = engagementLength / bolt.d

  // Bolt circle positions
  const boltPositions = Array.from({ length: numBolts }, (_, i) => {
    const angle = (2 * Math.PI * i) / numBolts - Math.PI / 2
    return { x: Math.cos(angle) * 50, y: Math.sin(angle) * 50, angle: (360 * i) / numBolts }
  })

  const tabs = [
    { key: "preload" as const, label: "Bolt Preload" },
    { key: "strip" as const, label: "Thread Stripping" },
    { key: "pattern" as const, label: "Bolt Circle" },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Fastener / Bolt Analysis</CardTitle>
        <CardDescription>Preload, thread stripping, and bolt circle calculations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-8">
          {tabs.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-5 py-2.5 rounded-md text-sm font-medium transition-colors ${tab === t.key ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent"}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "preload" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-2">
                <Label>Bolt Size</Label>
                <Select value={boltSize} onChange={e => setBoltSize(e.target.value)}>
                  {Object.keys(BOLT_DATA).map(k => <option key={k} value={k}>{k}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Torque</Label>
                <div className="flex gap-2">
                  <Input type="number" value={torque} onChange={e => setTorque(parseFloat(e.target.value) || 0)} />
                  <Select value={torqueUnit} onChange={e => setTorqueUnit(e.target.value as typeof torqueUnit)} className="w-24">
                    <option value="Nm">N·m</option>
                    <option value="ftlb">ft·lb</option>
                    <option value="inlb">in·lb</option>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>K Factor (nut factor)</Label>
                <Input type="number" step="0.01" value={kFactor} onChange={e => setKFactor(parseFloat(e.target.value) || 0.2)} />
                <span className="text-xs text-muted-foreground">Dry: 0.20, Lubed: 0.15, Anti-seize: 0.12</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <Card className="bg-accent/50">
                <CardContent className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-1">Clamp Force</div>
                  <div className="text-3xl font-bold text-green-400">{preloadN.toFixed(0)} N</div>
                  <div className="text-sm text-muted-foreground mt-1">{preloadLbf.toFixed(0)} lbf</div>
                </CardContent>
              </Card>
              <Card className="bg-accent/50">
                <CardContent className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-1">Bolt Stress</div>
                  <div className="text-3xl font-bold text-blue-400">{stressMPa.toFixed(1)} MPa</div>
                  <div className="text-sm text-muted-foreground mt-1">{(stressMPa * 0.145038).toFixed(1)} ksi</div>
                </CardContent>
              </Card>
              <Card className="bg-accent/50">
                <CardContent className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-1">Tensile Area</div>
                  <div className="text-3xl font-bold">{bolt.At} mm²</div>
                  <div className="text-sm text-muted-foreground mt-1">Pitch: {bolt.pitch} mm</div>
                </CardContent>
              </Card>
            </div>

            {/* Joint diagram */}
            <div className="mt-8">
              <h4 className="font-semibold mb-4">Joint Diagram (Simplified)</h4>
              <svg viewBox="0 0 400 200" className="w-full max-w-lg h-48">
                {/* Bolt stiffness line */}
                <line x1="50" y1="170" x2="200" y2="30" stroke="#60a5fa" strokeWidth="2" />
                <text x="100" y="80" fill="#60a5fa" fontSize="11">Bolt</text>
                {/* Joint stiffness line */}
                <line x1="200" y1="30" x2="350" y2="170" stroke="#f87171" strokeWidth="2" />
                <text x="280" y="80" fill="#f87171" fontSize="11">Joint</text>
                {/* Preload line */}
                <line x1="200" y1="30" x2="200" y2="170" stroke="#4ade80" strokeWidth="1" strokeDasharray="4" />
                <text x="205" y="100" fill="#4ade80" fontSize="10">Preload</text>
                {/* Axes */}
                <line x1="50" y1="170" x2="350" y2="170" stroke="#666" strokeWidth="1" />
                <line x1="50" y1="170" x2="50" y2="20" stroke="#666" strokeWidth="1" />
                <text x="180" y="195" fill="#999" fontSize="10">Deflection</text>
                <text x="10" y="100" fill="#999" fontSize="10" transform="rotate(-90 15 100)">Force</text>
              </svg>
            </div>
          </div>
        )}

        {tab === "strip" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label>Bolt Size</Label>
                <Select value={boltSize} onChange={e => setBoltSize(e.target.value)}>
                  {Object.keys(BOLT_DATA).map(k => <option key={k} value={k}>{k}</option>)}
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tapped Material</Label>
                <Select value={stripMaterial} onChange={e => setStripMaterial(e.target.value as typeof stripMaterial)}>
                  <option value="steel">Steel (~400 MPa shear)</option>
                  <option value="aluminum">Aluminum (~200 MPa shear)</option>
                  <option value="cast-iron">Cast Iron (~250 MPa shear)</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Required Clamp Force (N)</Label>
                <Input type="number" value={clampForceNeeded} onChange={e => setClampForceNeeded(parseFloat(e.target.value) || 0)} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <Card className="bg-accent/50">
                <CardContent className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-1">Min. Engagement Length</div>
                  <div className="text-3xl font-bold text-green-400">{engagementLength.toFixed(2)} mm</div>
                </CardContent>
              </Card>
              <Card className="bg-accent/50">
                <CardContent className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-1">Engagement Diameters</div>
                  <div className="text-3xl font-bold text-blue-400">{engagementDiameters.toFixed(1)}×D</div>
                  <div className="text-sm text-muted-foreground mt-1">Rule of thumb: 1.5×D (steel), 2.0×D (aluminum)</div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {tab === "pattern" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <Label>Bolt Circle Diameter (mm)</Label>
                <Input type="number" value={bcd} onChange={e => setBcd(parseFloat(e.target.value) || 0)} />
              </div>
              <div className="space-y-2">
                <Label>Number of Bolts</Label>
                <Input type="number" min={2} max={24} value={numBolts} onChange={e => setNumBolts(parseInt(e.target.value) || 2)} />
              </div>
              <div className="space-y-2">
                <Label>Bolt Size</Label>
                <Select value={boltSize} onChange={e => setBoltSize(e.target.value)}>
                  {Object.keys(BOLT_DATA).map(k => <option key={k} value={k}>{k}</option>)}
                </Select>
              </div>
            </div>

            <div className="flex flex-col items-center mt-6">
              <svg viewBox="-80 -80 160 160" className="w-72 h-72">
                <circle cx="0" cy="0" r="50" fill="none" stroke="#444" strokeWidth="1" strokeDasharray="4" />
                <circle cx="0" cy="0" r="2" fill="#666" />
                {boltPositions.map((p, i) => (
                  <g key={i}>
                    <circle cx={p.x} cy={p.y} r="4" fill="#60a5fa" stroke="#93c5fd" strokeWidth="1" />
                    <text x={p.x * 1.25} y={p.y * 1.25 + 3} fill="#999" fontSize="7" textAnchor="middle">
                      {p.angle.toFixed(0)}°
                    </text>
                  </g>
                ))}
                <text x="0" y="70" fill="#999" fontSize="7" textAnchor="middle">BCD: {bcd} mm</text>
              </svg>
              <div className="text-sm text-muted-foreground mt-4 text-center">
                Bolt spacing: {(Math.PI * bcd / numBolts).toFixed(1)} mm arc &nbsp;|&nbsp;
                Chord: {(2 * (bcd / 2) * Math.sin(Math.PI / numBolts)).toFixed(1)} mm
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
