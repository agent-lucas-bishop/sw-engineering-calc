"use client"
import React, { useState } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface DimRow {
  id: number
  name: string
  nominal: number
  tolPlus: number
  tolMinus: number
}

let nextId = 1

export default function ToleranceStackup() {
  const [rows, setRows] = useState<DimRow[]>([
    { id: nextId++, name: "Dim 1", nominal: 10, tolPlus: 0.1, tolMinus: 0.1 },
    { id: nextId++, name: "Dim 2", nominal: 25, tolPlus: 0.05, tolMinus: 0.05 },
    { id: nextId++, name: "Dim 3", nominal: 15, tolPlus: 0.08, tolMinus: 0.08 },
  ])

  const addRow = () => {
    setRows([...rows, { id: nextId++, name: `Dim ${rows.length + 1}`, nominal: 0, tolPlus: 0, tolMinus: 0 }])
  }

  const removeRow = (id: number) => {
    if (rows.length > 1) setRows(rows.filter(r => r.id !== id))
  }

  const updateRow = (id: number, field: keyof DimRow, value: string) => {
    setRows(rows.map(r => r.id === id ? { ...r, [field]: field === "name" ? value : parseFloat(value) || 0 } : r))
  }

  const totalNominal = rows.reduce((s, r) => s + r.nominal, 0)
  const totalTolPlus = rows.reduce((s, r) => s + r.tolPlus, 0)
  const totalTolMinus = rows.reduce((s, r) => s + r.tolMinus, 0)
  const rssTolPlus = Math.sqrt(rows.reduce((s, r) => s + r.tolPlus ** 2, 0))
  const rssTolMinus = Math.sqrt(rows.reduce((s, r) => s + r.tolMinus ** 2, 0))

  const wcMax = totalNominal + totalTolPlus
  const wcMin = totalNominal - totalTolMinus
  const rssMax = totalNominal + rssTolPlus
  const rssMin = totalNominal - rssTolMinus

  const maxContrib = Math.max(...rows.map(r => r.tolPlus + r.tolMinus), 0.001)

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Tolerance Stackup Calculator</CardTitle>
          <CardDescription>Linear 1D stackup analysis — worst case & RSS (statistical)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Dimension rows */}
          <div className="space-y-3">
            <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-3 text-sm font-medium text-muted-foreground">
              <span>Name</span><span>Nominal</span><span>+Tol</span><span>−Tol</span><span></span>
            </div>
            {rows.map(row => (
              <div key={row.id} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-3 items-center">
                <Input value={row.name} onChange={e => updateRow(row.id, "name", e.target.value)} />
                <Input type="number" step="any" value={row.nominal || ""} onChange={e => updateRow(row.id, "nominal", e.target.value)} />
                <Input type="number" step="any" value={row.tolPlus || ""} onChange={e => updateRow(row.id, "tolPlus", e.target.value)} />
                <Input type="number" step="any" value={row.tolMinus || ""} onChange={e => updateRow(row.id, "tolMinus", e.target.value)} />
                <Button variant="ghost" size="icon" onClick={() => removeRow(row.id)} className="text-red-400 hover:text-red-300">✕</Button>
              </div>
            ))}
            <Button variant="outline" onClick={addRow} className="mt-2">+ Add Dimension</Button>
          </div>

          {/* Results */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            <Card className="bg-accent/50">
              <CardContent className="p-6 space-y-3">
                <h4 className="font-semibold text-lg">Worst Case</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-muted-foreground">Nominal Stack:</span><span>{totalNominal.toFixed(4)}</span>
                  <span className="text-muted-foreground">Max:</span><span className="text-green-400">{wcMax.toFixed(4)}</span>
                  <span className="text-muted-foreground">Min:</span><span className="text-blue-400">{wcMin.toFixed(4)}</span>
                  <span className="text-muted-foreground">Total Range:</span><span>{(totalTolPlus + totalTolMinus).toFixed(4)}</span>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-accent/50">
              <CardContent className="p-6 space-y-3">
                <h4 className="font-semibold text-lg">RSS (Statistical)</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-muted-foreground">Nominal Stack:</span><span>{totalNominal.toFixed(4)}</span>
                  <span className="text-muted-foreground">Max:</span><span className="text-green-400">{rssMax.toFixed(4)}</span>
                  <span className="text-muted-foreground">Min:</span><span className="text-blue-400">{rssMin.toFixed(4)}</span>
                  <span className="text-muted-foreground">Total Range:</span><span>{(rssTolPlus + rssTolMinus).toFixed(4)}</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Bar chart */}
          <div className="mt-8">
            <h4 className="font-semibold mb-4">Tolerance Contributions</h4>
            <div className="space-y-3">
              {rows.map(row => {
                const contrib = row.tolPlus + row.tolMinus
                const pct = (contrib / (totalTolPlus + totalTolMinus)) * 100
                const barW = (contrib / maxContrib) * 100
                return (
                  <div key={row.id} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span>{row.name}</span>
                      <span className="text-muted-foreground">±{(contrib / 2).toFixed(4)} ({pct.toFixed(1)}%)</span>
                    </div>
                    <div className="h-6 rounded bg-muted overflow-hidden">
                      <div className="h-full rounded bg-primary/70 transition-all" style={{ width: `${barW}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
