import React, { useEffect, useMemo, useRef, useState } from "react"
import type { Cell, Puzzle } from "./engine/types.ts"
import { loadPuzzles } from "./engine/loader.ts"
import { parsePuzzle } from "./engine/parser.ts"
import { cn } from "./lib/utils.ts"
import "./App.css"

const GRID_SIZE = 5
const CELL_SIZE = 60
const DEBUG_SHOW_GRID_CELL_ID = false
const DEBUG_SHOW_PUZZLE_COMPLETE_BANNER = false

function getRow(id: number): number {
  return Math.floor(id / GRID_SIZE)
}

function getCol(id: number): number {
  return id % GRID_SIZE
}

function areAdjacent(cells: Cell[], id1: number, id2: number): boolean {
  const r1 = getRow(id1)
  const c1 = getCol(id1)
  const r2 = getRow(id2)
  const c2 = getCol(id2)

  // Check if adjacent
  const dr = Math.abs(r1 - r2)
  const dc = Math.abs(c1 - c2)
  if (!((dr === 1 && dc === 0) || (dr === 0 && dc === 1))) {
    return false
  }

  // Check walls
  if (r1 === r2) {
    const leftId = Math.min(id1, id2) // horizontal movement
    if (cells.at(leftId)?.wall?.right) return false
  } else {
    const topId = Math.min(id1, id2) // vertical movement
    if (cells.at(topId)?.wall?.bottom) return false
  }
  return true
}

function getNextRequiredNumber(cells: Cell[], currentPath: number[]) {
  const numbersInPath = currentPath
    .map((id) => cells.at(id)?.number)
    .filter((n) => n !== undefined && n !== null)
    .sort((a, b) => a - b) as number[]

  if (numbersInPath.length === 0) return 1

  const maxNumber = Math.max(...cells.map((c) => c.number).filter((x) => x !== null)) // .filter(Boolean)
  for (let i = 1; i <= maxNumber; i++) {
    if (!numbersInPath.includes(i)) return i
  }
  return null
}

// // What number must the path hit next?
// const getNextRequiredNumber = (currentPath) => {
//   const visited = currentPath.map((id) => cells[id].number).filter(Boolean)
//   return visited.length === 0 ? 1 : Math.max(...visited) + 1 <= maxCheckpoint ? Math.max(...visited) + 1 : null
// }

function App() {
  const [puzzles, setPuzzles] = useState<Puzzle[]>([])
  useEffect(() => {
    const fetchPuzzles = async () => {
      const loaded = await loadPuzzles()
      setPuzzles(loaded)
    }
    // noinspection JSIgnoredPromiseFromCall
    fetchPuzzles()
  }, [])

  // @ts-expect-error: TS6133: setCurrentId is declared but its value is never read.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [currentId, setCurrentId] = useState(0)

  const parsedPuzzles = puzzles.map(parsePuzzle) // NOTE: React compiler will memoize this, recalculate when puzzles change
  const currentPuzzle = parsedPuzzles[currentId]

  const cells = currentPuzzle?.cells

  const [isComplete, setIsComplete] = useState(false)
  const [isDrawing, setIsDrawing] = useState(false)
  const [path, setPath] = useState<number[]>([])
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current as HTMLCanvasElement
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (path.length > 1) {
      ctx.strokeStyle = isComplete ? "#10b981" : "#f97316"
      ctx.lineWidth = Math.max(CELL_SIZE - 16, 4)
      ctx.lineCap = "round"
      ctx.lineJoin = "round"

      ctx.beginPath()
      const firstCell = path[0]
      const startX = getCol(firstCell) * CELL_SIZE + CELL_SIZE / 2
      const startY = getRow(firstCell) * CELL_SIZE + CELL_SIZE / 2
      ctx.moveTo(startX, startY)

      for (let i = 1; i < path.length; i++) {
        const cellId = path[i]
        const x = getCol(cellId) * CELL_SIZE + CELL_SIZE / 2
        const y = getRow(cellId) * CELL_SIZE + CELL_SIZE / 2
        ctx.lineTo(x, y)
      }
      ctx.stroke()
    }
  }, [path, isComplete])

  const handleClear = () => {
    setIsComplete(false)
    setPath([])
  }

  const handleUndo = () => {
    if (path.length > 0) {
      setIsComplete(false)
      setPath(path.slice(0, -1))
    }
  }

  return (
    <>
      <div className="from-chart-1 to-chart-3 flex min-h-screen flex-col items-center justify-center bg-gradient-to-br py-4 select-none">
        <div className="bg-secondary w-full max-w-md rounded-3xl p-8 shadow-2xl">
          <div className="mb-6 text-center">
            <div className="bg-primary mb-4 inline-block rounded-full px-6 py-2">
              <p className="text-secondary text-sm font-semibold">Complete the path</p>
            </div>
            <h1 className="text-primary mb-2 text-5xl font-bold">Continuum</h1>
          </div>

          {DEBUG_SHOW_PUZZLE_COMPLETE_BANNER && isComplete && (
            <div className="mb-4 rounded-lg border-2 border-green-500 bg-green-100 p-4 text-center">
              <p className="text-lg font-bold text-green-700">Puzzle Complete!</p>
            </div>
          )}

          <div className="relative mb-6 flex justify-center">
            <Grid
              cells={cells}
              path={path}
              isComplete={isComplete}
              setIsComplete={setIsComplete}
              setPath={setPath}
              isDrawing={isDrawing}
              setIsDrawing={setIsDrawing}
            />

            {canvasRef && (
              <canvas
                ref={canvasRef}
                width={GRID_SIZE * CELL_SIZE}
                height={GRID_SIZE * CELL_SIZE}
                className="~overflow-hidden pointer-events-none absolute top-2 left-1/2 -translate-x-1/2"
              />
            )}
          </div>

          <div className="flex justify-center gap-3">
            <button
              onClick={handleClear}
              className="bg-background hover:bg-primary hover:text-secondary text-primary rounded-lg px-6 py-3 font-semibold transition-colors active:scale-[0.96]"
            >
              Clear
            </button>
            <button
              onClick={handleUndo}
              className="bg-background hover:bg-primary hover:text-secondary text-primary rounded-lg px-6 py-3 font-semibold transition-colors active:scale-[0.96]"
            >
              Undo
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

type GridProps = {
  cells: Cell[]
  path: number[]
  isComplete: boolean
  setIsComplete: (isComplete: boolean) => void
  setPath: (path: number[]) => void
  isDrawing: boolean
  setIsDrawing: (isDrawing: boolean) => void
}

const Grid = ({ cells, path, isComplete, setIsComplete, setPath, isDrawing, setIsDrawing }: GridProps) => {
  const pathSet = useMemo(() => new Set(path), [path]) // avoid includes on hot paths

  const handleMouseDown = (cellId: number) => {
    if (pathSet.has(cellId)) return // this matters because mouse enter fires a lot.

    if (isComplete) return

    const cell = cells.at(cellId)
    if (!cell) {
      return
    } else if (cell.number === 1) {
      setIsDrawing(true)
      setPath([cellId])
    } else if (path.includes(cellId)) {
      setIsDrawing(true)
      setPath(path.slice(0, path.indexOf(cellId) + 1))
    }
  }

  const handleMouseEnter = (cellId: number, e?: React.MouseEvent) => {
    if (e && e.buttons !== 1) return // gate drawing by mouse button instead of isDrawing
    if (!isDrawing || path.includes(cellId)) return

    const lastCellId = path.at(path.length - 1)
    if (lastCellId === undefined) return
    if (!areAdjacent(cells, lastCellId, cellId)) return

    const cell = cells.at(cellId)
    if (!cell) return

    const nextRequired: number | null = getNextRequiredNumber(cells, path)
    if (cell.number !== null && cell.number !== nextRequired) return

    const newPath = [...path, cellId]
    setPath(newPath)

    // Check if complete
    const allNumbersInOrder = cells.filter((x) => x.number !== null).every((x) => newPath.indexOf(x.id) !== -1)
    if (allNumbersInOrder) {
      setIsComplete(true)
      setIsDrawing(false)
    }
  }

  // TODO: Make this smooth for mobile?
  const handleMouseUp = () => {
    setIsDrawing(false)
  }

  return (
    <div
      className="grid gap-0 rounded-lg bg-gray-200 p-2"
      style={{
        gridTemplateColumns: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
        gridTemplateRows: `repeat(${GRID_SIZE}, ${CELL_SIZE}px)`,
        width: `${GRID_SIZE * CELL_SIZE + 16}px`,
        height: `${GRID_SIZE * CELL_SIZE + 16}px`,
      }}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {cells?.map((cell) => (
        <div
          key={cell.id}
          onMouseDown={() => handleMouseDown(cell.id)}
          onMouseEnter={(e) => handleMouseEnter(cell.id, e)}
          className={cn(
            `relative flex h-[${CELL_SIZE}px] w-[${CELL_SIZE}px] cursor-pointer items-center justify-center border border-gray-300 transition-colors`,
            path.includes(cell.id) ? (isComplete ? "bg-green-200" : "bg-orange-200") : "bg-white hover:bg-gray-50"
          )}
          style={{
            borderRightWidth: cell.wall.right ? "4px" : "1px",
            borderBottomWidth: cell.wall.bottom ? "4px" : "1px",
            borderRightColor: cell.wall.right ? "#1f2937" : "#d1d5db",
            borderBottomColor: cell.wall.bottom ? "#1f2937" : "#d1d5db",
          }}
        >
          <>
            {cell.number && (
              <GridCellNumber
                cellNumber={cell.number}
                className={path.includes(cell.id) ? "~text-orange-600 text-white" : "~text-gray-700 text-gray-200"}
              />
            )}
            {DEBUG_SHOW_GRID_CELL_ID && <code className={"absolute top-0 right-0 scale-50 font-mono"}>{cell.id}</code>}
          </>
        </div>
      ))}
    </div>
  )
}

// Avoid text select on numbers/checkpoints in grid cell
const GridCellNumber = ({ cellNumber, className }: { cellNumber: number; className: string }) => {
  return <div className={cn("z-999 rounded-full bg-black px-3 py-1 text-lg font-bold", className)}>{cellNumber}</div>
}

export default App
