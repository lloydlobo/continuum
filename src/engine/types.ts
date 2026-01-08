import { z } from "zod"

// --- Authoring Layer ---

export const WallDirSchema = z.enum(["right", "bottom"])

const ClueSchema = z.object({
  cell: z.number().int().nonnegative(),
  value: z.number().int().positive(),
})

const WallSchema = z.object({
  cell: z.number().int().nonnegative(),
  dir: WallDirSchema,
})

export const PuzzleSchema = z.object({
  id: z.number().int().nonnegative(),
  size: z.number().int().positive(),
  clues: z.array(ClueSchema),
  walls: z.array(WallSchema),
})

// --- Runtime Layer ---

export type WallDir = z.infer<typeof WallDirSchema>

export type Puzzle = z.infer<typeof PuzzleSchema>

export type Walls = Record<WallDir, boolean>

export type Cell = { id: number; number: number | null; wall: Walls }

export type ParsedPuzzle = { id: number; size: number; cells: Cell[] }

export type GameState = {
  path: number[]
  isComplete: boolean
}
