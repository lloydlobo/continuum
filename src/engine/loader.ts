import { type Puzzle, PuzzleSchema } from "./types.ts"

export async function loadPuzzles(): Promise<Puzzle[]> {
  const modules = import.meta.glob("../data/puzzles/*.json")
  const loaders = Object.values(modules)

  const raw = await Promise.all(loaders.map((loader) => loader()))

  const puzzles: Puzzle[] = raw.map((r, i) => {
    try {
      return PuzzleSchema.parse(r)
    } catch (err) {
      console.error(`Puzzle ${i} failed validation:`, err)
      throw err
    }
  })

  puzzles.sort((a, b) => a.id - b.id) // sort by id for deterministic order

  return puzzles
}
