import type { Board, Bonus, Cell, Coord, Tile } from './types.ts'

export function createEmptyBoard(size: number, bonusLayout?: Bonus[][]): Board {

  const cells: Cell[][] = []

  for (let row = 0; row < size; row++) {
    const rowCells: Cell[] = []
    for (let col = 0; col < size; col++) {
      const cell: Cell = { bonus: bonusLayout ? bonusLayout[row][col] : null, tile: null }
      rowCells.push(cell)
    }
    cells.push(rowCells)
  }

  return {
    size: size, cells: cells
  }

}

export function inBounds(board: Board, coord: Coord): boolean {
  return coord.row >= 0 && coord.row < board.size && coord.col >= 0 && coord.col < board.size
}

export function getCell(board: Board, coord: Coord): Cell {
  if (inBounds(board, coord)) {
    return board.cells[coord.row][coord.col]
  } else {
    throw new Error(`Coordinate out of bounds: (${coord.row}, ${coord.col})`)
  }
}

export function setTile(board: Board, coord: Coord, tile: Tile | null): Board {
  if (inBounds(board, coord)) {
    const newCells = board.cells.map(row => row.map(cell => ({ ...cell }))) // Deep copy of cells
    newCells[coord.row][coord.col] = { bonus: null, tile: tile } // Bonus no longer applies once a tile is placed
    return {
      ...board,
      cells: newCells
    }
  } else {
    throw new Error(`Coordinate out of bounds: (${coord.row}, ${coord.col})`)
  }
}

