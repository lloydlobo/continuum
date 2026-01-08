import type { Cell, ParsedPuzzle, Puzzle } from "./types.ts"

export function parsePuzzle(puzzle: Puzzle): ParsedPuzzle {
  const { id, size, clues, walls } = puzzle

  const cells: Cell[] = Array.from({ length: size * size }, (_, cellId) => ({
    id: cellId,
    number: null,
    wall: { right: false, bottom: false },
  }))

  for (const { cell, value } of clues) cells[cell].number = value
  for (const { cell, dir } of walls) cells[cell].wall[dir] = true

  return { id, size, cells }
}
