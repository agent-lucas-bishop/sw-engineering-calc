"use client"
import React, { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"

export default function GDTBonus() {
  const [condition, setCondition] = useState<"MMC" | "LMC">("MMC")
  const [featureType, setFeatureType] = useState<"hole" | "pin">("hole")
  const [featureSize, setFeatureSize] = useState(10.0)
  const [tolPlus, setTolPlus] = useState(0.1)
  const [tolMinus, setTolMinus] = useState(0.0)
  const [positionTol, setPositionTol] = useState(0.5)
  const [actualSize, setActualSize] = useState(10.05)

  // Datum
  const [datumSize] = useState(10.0)
  const [datumTolPlus] = useState(0.1)
  const [datumTolMinus] = useState(0.0)
  const [datumActualSize, setDatumActualSize] = useState(10.05)
  const [datumCondition, setDatumCondition] = useState<"MMC" | "LMC" | "RFS">("RFS")

  // Calculations
  const mmc = featureType === "hole" ? featureSize - tolMinus : featureSize + tolPlus
  const lmc = featureType === "hole" ? featureSize + tolPlus : featureSize - tolMinus

  const virtualCondition = condition === "MMC"
    ? (featureType === "hole" ? mmc - positionTol : mmc + positionTol)
    : (featureType === "hole" ? lmc + positionTol : lmc - positionTol)

  // Feature bonus
  const featureBonus = condition === "MMC"
    ? Math.abs(actualSize - mmc)
    : Math.abs(actualSize - lmc)

  // Datum bonus
  const datumMMC = datumSize - datumTolMinus // assuming datum is a hole
  const datumLMC = datumSize + datumTolPlus
  let datumBonus = 0
  if (datumCondition === "MMC") datumBonus = Math.abs(datumActualSize - datumMMC)
  else if (datumCondition === "LMC") datumBonus = Math.abs(datumActualSize - datumLMC)

  const totalTol = positionTol + featureBonus + datumBonus
  const totalDiaTol = totalTol // already diametral for position

  // Range for visualization
  const maxFeatureSize = featureSize + tolPlus
  const minFeatureSize = featureSize - tolMinus
  const sizeRange = maxFeatureSize - minFeatureSize
  const chartMin = minFeatureSize - sizeRange * 0.1
  const chartMax = maxFeatureSize + sizeRange * 0.1
  void chartMin; void chartMax

  return (
    <Card>
      <CardHeader>
        <CardTitle>GD&T Bonus Tolerance Calculator</CardTitle>
        <CardDescription>Calculate available positional tolerance with MMC/LMC bonus</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Inputs */}
          <div className="space-y-6">
            <h4 className="font-semibold text-lg">Feature</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Feature Type</Label>
                <Select value={featureType} onChange={e => setFeatureType(e.target.value as "hole" | "pin")}>
                  <option value="hole">Hole (Internal)</option>
                  <option value="pin">Pin/Boss (External)</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Material Condition</Label>
                <Select value={condition} onChange={e => setCondition(e.target.value as "MMC" | "LMC")}>
                  <option value="MMC">MMC (Ⓜ)</option>
                  <option value="LMC">LMC (Ⓛ)</option>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Nominal Size</Label>
                <Input type="number" step="0.001" value={featureSize} onChange={e => setFeatureSize(parseFloat(e.target.value) || 0)} />
              </div>
              <div className="space-y-2">
                <Label>+Tolerance</Label>
                <Input type="number" step="0.001" value={tolPlus} onChange={e => setTolPlus(parseFloat(e.target.value) || 0)} />
              </div>
              <div className="space-y-2">
                <Label>−Tolerance</Label>
                <Input type="number" step="0.001" value={tolMinus} onChange={e => setTolMinus(parseFloat(e.target.value) || 0)} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Position Tolerance (⌀)</Label>
                <Input type="number" step="0.001" value={positionTol} onChange={e => setPositionTol(parseFloat(e.target.value) || 0)} />
              </div>
              <div className="space-y-2">
                <Label>Actual Produced Size</Label>
                <Input type="number" step="0.001" value={actualSize} onChange={e => setActualSize(parseFloat(e.target.value) || 0)} />
              </div>
            </div>

            <h4 className="font-semibold text-lg mt-6">Datum Feature (optional)</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Datum Condition</Label>
                <Select value={datumCondition} onChange={e => setDatumCondition(e.target.value as "MMC" | "LMC" | "RFS")}>
                  <option value="RFS">RFS (no bonus)</option>
                  <option value="MMC">MMC (Ⓜ)</option>
                  <option value="LMC">LMC (Ⓛ)</option>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Datum Actual Size</Label>
                <Input type="number" step="0.001" value={datumActualSize} onChange={e => setDatumActualSize(parseFloat(e.target.value) || 0)} />
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-accent/50">
                <CardContent className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-1">MMC</div>
                  <div className="text-2xl font-bold">{mmc.toFixed(3)}</div>
                </CardContent>
              </Card>
              <Card className="bg-accent/50">
                <CardContent className="p-6 text-center">
                  <div className="text-sm text-muted-foreground mb-1">LMC</div>
                  <div className="text-2xl font-bold">{lmc.toFixed(3)}</div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-accent/50">
              <CardContent className="p-6 text-center">
                <div className="text-sm text-muted-foreground mb-1">Virtual Condition</div>
                <div className="text-2xl font-bold text-yellow-400">{virtualCondition.toFixed(3)}</div>
              </CardContent>
            </Card>

            <div className="space-y-3 p-6 rounded-lg bg-muted/50">
              <div className="flex justify-between"><span className="text-muted-foreground">Stated Position Tol:</span><span>⌀ {positionTol.toFixed(3)}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Feature Bonus:</span><span className="text-green-400">+ {featureBonus.toFixed(3)}</span></div>
              {datumCondition !== "RFS" && (
                <div className="flex justify-between"><span className="text-muted-foreground">Datum Bonus:</span><span className="text-blue-400">+ {datumBonus.toFixed(3)}</span></div>
              )}
              <div className="border-t border-border pt-3 flex justify-between font-semibold text-lg">
                <span>Total Available:</span>
                <span className="text-green-400">⌀ {totalDiaTol.toFixed(3)}</span>
              </div>
            </div>

            {/* Visual */}
            <div className="mt-4">
              <h4 className="font-semibold mb-3">Tolerance Zone Visualization</h4>
              <svg viewBox="0 0 300 120" className="w-full h-32">
                {/* Stated tolerance */}
                <rect x="50" y="20" width="200" height="25" rx="4" fill="#1e3a5f" stroke="#3b82f6" strokeWidth="1" />
                <text x="150" y="37" fill="#93c5fd" fontSize="10" textAnchor="middle">Stated: ⌀{positionTol.toFixed(3)}</text>
                {/* Bonus */}
                <rect x="50" y="50" width={200 * (totalDiaTol / Math.max(totalDiaTol, positionTol))} height="25" rx="4" fill="#14532d" stroke="#4ade80" strokeWidth="1" />
                <text x="150" y="67" fill="#86efac" fontSize="10" textAnchor="middle">Total: ⌀{totalDiaTol.toFixed(3)}</text>
                {/* Legend */}
                <rect x="50" y="90" width="10" height="10" fill="#1e3a5f" />
                <text x="65" y="99" fill="#999" fontSize="9">Stated</text>
                <rect x="120" y="90" width="10" height="10" fill="#14532d" />
                <text x="135" y="99" fill="#999" fontSize="9">With Bonus</text>
              </svg>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
