

// A position on the board
export type Coord = {
  row: number
  col: number
}

// Word placement direction
export type Direction = "horizontal" | "vertical"

export type Letter =
  | "A" | "B" | "C" | "D" | "E"
  | "F" | "G" | "H" | "I" | "J"
  | "K" | "L" | "M" | "N" | "O"
  | "P" | "Q" | "R" | "S" | "T"
  | "U" | "V" | "W" | "X" | "Y"
  | "Z"

export type RackTile = { kind: "letter", letter: Letter } | { kind: "blank" }

export type Tile = {
  letter: Letter
  isBlank: boolean
}

export type Bonus = "DL" | "TL" | "DW" | "TW" | null

export type Cell = {
  tile: Tile | null
  bonus: Bonus
}

export type Board = {
  size: number
  cells: Cell[][]
}

export type Rack = RackTile[]

export type PlacedTile = {
  coord: Coord
  tile: Tile
}

export type Move = {
  start: Coord
  direction: Direction
  tiles: PlacedTile[]
  words: string[]
  score: number
}

export type GameState = {
  board: Board
  rack: Rack
}

export type SolverResult = {
  moves: Move[]
}
