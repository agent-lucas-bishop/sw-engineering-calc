"use client"
import React, { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"

type Support = "simply-supported" | "cantilever"
type LoadType = "point-center" | "point-any" | "distributed" | "moment"

export default function BeamCalculator() {
  const [support, setSupport] = useState<Support>("simply-supported")
  const [loadType, setLoadType] = useState<LoadType>("point-center")
  const [length, setLength] = useState(1000)  // mm
  const [load, setLoad] = useState(1000)       // N or N/mm
  const [loadPos, setLoadPos] = useState(500)  // mm from left
  const [E, setE] = useState(200)              // GPa
  const [I, setI] = useState(100000)           // mm⁴
  const [c, setC] = useState(25)               // mm (distance to outer fiber)

  const L = length
  const P = load
  const a = loadPos
  const b = L - a
  const EI = E * 1e3 * I  // N·mm² (E in GPa → MPa * I in mm⁴)

  let maxDeflection = 0
  let maxMoment = 0
  let R1 = 0
  let R2 = 0
  let description = ""

  if (support === "simply-supported") {
    if (loadType === "point-center") {
      R1 = P / 2; R2 = P / 2
      maxMoment = P * L / 4
      maxDeflection = P * L ** 3 / (48 * EI)
      description = "Point load at center"
    } else if (loadType === "point-any") {
      R1 = P * b / L; R2 = P * a / L
      maxMoment = P * a * b / L
      maxDeflection = P * a * b * (a + 2 * b) * Math.sqrt(3 * a * (a + 2 * b)) / (27 * EI * L)
      if (a > b) maxDeflection = P * b * a * (b + 2 * a) * Math.sqrt(3 * b * (b + 2 * a)) / (27 * EI * L)
      description = `Point load at ${a} mm from left`
    } else if (loadType === "distributed") {
      const w = P  // N/mm
      R1 = w * L / 2; R2 = w * L / 2
      maxMoment = w * L ** 2 / 8
      maxDeflection = 5 * w * L ** 4 / (384 * EI)
      description = "Uniform distributed load"
    } else {
      const M = P  // N·mm
      R1 = M / L; R2 = -M / L
      maxMoment = M
      maxDeflection = M * L ** 2 / (9 * Math.sqrt(3) * EI)
      description = "Moment at center"
    }
  } else {
    // Cantilever
    if (loadType === "point-center" || loadType === "point-any") {
      const dist = loadType === "point-center" ? L : a
      R1 = P
      maxMoment = P * dist
      maxDeflection = P * dist ** 2 * (3 * L - dist) / (6 * EI)
      description = loadType === "point-center" ? "Point load at free end" : `Point load at ${a} mm`
    } else if (loadType === "distributed") {
      const w = P
      R1 = w * L
      maxMoment = w * L ** 2 / 2
      maxDeflection = w * L ** 4 / (8 * EI)
      description = "Uniform distributed load"
    } else {
      const M = P
      R1 = 0
      maxMoment = M
      maxDeflection = M * L ** 2 / (2 * EI)
      description = "Moment at free end"
    }
  }

  const maxStress = maxMoment * c / I  // MPa

  // SVG beam diagram
  const svgW = 500, svgH = 180
  const beamY = 80, beamL = 380, beamX = 60

  return (
    <Card>
      <CardHeader>
        <CardTitle>Beam Calculator</CardTitle>
        <CardDescription>Simply supported & cantilever beams with common load cases</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <Label>Support Type</Label>
            <Select value={support} onChange={e => setSupport(e.target.value as Support)}>
              <option value="simply-supported">Simply Supported</option>
              <option value="cantilever">Cantilever</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Load Type</Label>
            <Select value={loadType} onChange={e => setLoadType(e.target.value as LoadType)}>
              <option value="point-center">{support === "cantilever" ? "Point Load (End)" : "Point Load (Center)"}</option>
              <option value="point-any">Point Load (Custom Position)</option>
              <option value="distributed">Distributed Load (UDL)</option>
              <option value="moment">Applied Moment</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Beam Length (mm)</Label>
            <Input type="number" value={length} onChange={e => setLength(parseFloat(e.target.value) || 0)} />
          </div>
          <div className="space-y-2">
            <Label>{loadType === "distributed" ? "Load (N/mm)" : loadType === "moment" ? "Moment (N·mm)" : "Load (N)"}</Label>
            <Input type="number" value={load} onChange={e => setLoad(parseFloat(e.target.value) || 0)} />
          </div>
        </div>

        {loadType === "point-any" && (
          <div className="w-64 space-y-2">
            <Label>Load Position from Left (mm)</Label>
            <Input type="number" value={loadPos} onChange={e => setLoadPos(parseFloat(e.target.value) || 0)} />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-2">
            <Label>Elastic Modulus E (GPa)</Label>
            <Input type="number" step="0.1" value={E} onChange={e => setE(parseFloat(e.target.value) || 0)} />
          </div>
          <div className="space-y-2">
            <Label>Moment of Inertia I (mm⁴)</Label>
            <Input type="number" value={I} onChange={e => setI(parseFloat(e.target.value) || 0)} />
          </div>
          <div className="space-y-2">
            <Label>Distance to Outer Fiber c (mm)</Label>
            <Input type="number" step="0.1" value={c} onChange={e => setC(parseFloat(e.target.value) || 0)} />
          </div>
        </div>

        {/* Beam diagram */}
        <div className="mt-8">
          <h4 className="font-semibold mb-3">Beam Diagram</h4>
          <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full max-w-2xl h-44">
            {/* Beam */}
            <line x1={beamX} y1={beamY} x2={beamX + beamL} y2={beamY} stroke="#60a5fa" strokeWidth="4" />

            {/* Supports */}
            {support === "simply-supported" ? (
              <>
                <polygon points={`${beamX},${beamY + 5} ${beamX - 12},${beamY + 25} ${beamX + 12},${beamY + 25}`} fill="none" stroke="#999" strokeWidth="1.5" />
                <polygon points={`${beamX + beamL},${beamY + 5} ${beamX + beamL - 12},${beamY + 25} ${beamX + beamL + 12},${beamY + 25}`} fill="none" stroke="#999" strokeWidth="1.5" />
              </>
            ) : (
              <>
                <line x1={beamX} y1={beamY - 20} x2={beamX} y2={beamY + 20} stroke="#999" strokeWidth="3" />
                {[0, 1, 2, 3].map(i => (
                  <line key={i} x1={beamX - 10} y1={beamY - 15 + i * 10} x2={beamX} y2={beamY - 10 + i * 10} stroke="#999" strokeWidth="1" />
                ))}
              </>
            )}

            {/* Load */}
            {loadType === "distributed" ? (
              <>
                {Array.from({ length: 10 }, (_, i) => {
                  const x = beamX + (beamL / 9) * i
                  return <line key={i} x1={x} y1={beamY - 35} x2={x} y2={beamY - 5} stroke="#f87171" strokeWidth="1.5" markerEnd="url(#arrowRed)" />
                })}
                <line x1={beamX} y1={beamY - 35} x2={beamX + beamL} y2={beamY - 35} stroke="#f87171" strokeWidth="1.5" />
                <text x={beamX + beamL / 2} y={beamY - 42} fill="#f87171" fontSize="10" textAnchor="middle">w = {load} N/mm</text>
              </>
            ) : loadType === "moment" ? (
              <>
                <path d={`M ${beamX + beamL / 2 - 15} ${beamY - 25} A 15 15 0 1 1 ${beamX + beamL / 2 + 15} ${beamY - 25}`} fill="none" stroke="#f59e0b" strokeWidth="2" />
                <text x={beamX + beamL / 2} y={beamY - 42} fill="#f59e0b" fontSize="10" textAnchor="middle">M = {load} N·mm</text>
              </>
            ) : (
              <>
                {(() => {
                  const lx = loadType === "point-center"
                    ? (support === "cantilever" ? beamX + beamL : beamX + beamL / 2)
                    : beamX + (loadPos / length) * beamL
                  return (
                    <>
                      <line x1={lx} y1={beamY - 45} x2={lx} y2={beamY - 5} stroke="#f87171" strokeWidth="2" />
                      <polygon points={`${lx},${beamY - 5} ${lx - 5},${beamY - 15} ${lx + 5},${beamY - 15}`} fill="#f87171" />
                      <text x={lx} y={beamY - 50} fill="#f87171" fontSize="10" textAnchor="middle">P = {load} N</text>
                    </>
                  )
                })()}
              </>
            )}

            {/* Dimension */}
            <text x={beamX + beamL / 2} y={beamY + 45} fill="#999" fontSize="10" textAnchor="middle">L = {length} mm</text>
          </svg>
        </div>

        {/* Results */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-accent/50">
            <CardContent className="p-6 text-center">
              <div className="text-sm text-muted-foreground mb-1">Max Deflection</div>
              <div className="text-2xl font-bold text-green-400">{maxDeflection.toFixed(4)} mm</div>
              <div className="text-xs text-muted-foreground mt-1">{(maxDeflection * 0.03937).toFixed(4)} in</div>
            </CardContent>
          </Card>
          <Card className="bg-accent/50">
            <CardContent className="p-6 text-center">
              <div className="text-sm text-muted-foreground mb-1">Max Bending Stress</div>
              <div className="text-2xl font-bold text-blue-400">{maxStress.toFixed(1)} MPa</div>
              <div className="text-xs text-muted-foreground mt-1">{(maxStress * 0.145038).toFixed(1)} ksi</div>
            </CardContent>
          </Card>
          <Card className="bg-accent/50">
            <CardContent className="p-6 text-center">
              <div className="text-sm text-muted-foreground mb-1">Max Moment</div>
              <div className="text-2xl font-bold text-yellow-400">{maxMoment.toFixed(0)} N·mm</div>
              <div className="text-xs text-muted-foreground mt-1">{(maxMoment * 0.00885075).toFixed(2)} in·lb</div>
            </CardContent>
          </Card>
          <Card className="bg-accent/50">
            <CardContent className="p-6 text-center">
              <div className="text-sm text-muted-foreground mb-1">Reactions</div>
              <div className="text-lg font-bold">R₁ = {R1.toFixed(1)} N</div>
              {support === "simply-supported" && <div className="text-lg font-bold">R₂ = {R2.toFixed(1)} N</div>}
            </CardContent>
          </Card>
        </div>

        <div className="text-sm text-muted-foreground mt-4 p-4 rounded bg-muted/30">
          <strong>Load case:</strong> {description} &nbsp;|&nbsp;
          <strong>L/deflection ratio:</strong> {(length / Math.max(maxDeflection, 0.0001)).toFixed(0)}:1
          {maxStress > 250 && <span className="text-yellow-400 ml-4">⚠ Stress may exceed yield for mild steel</span>}
        </div>
      </CardContent>
    </Card>
  )
}
