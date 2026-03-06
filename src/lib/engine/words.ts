import type { Board, Coord, Direction, PlacedTile } from './types.ts';
import { getCell, inBounds, setTile } from './board.ts';

export type FormedWord = { coords: Coord[]; word: string; includesNewTile: boolean };
export type FormedWords = { main: FormedWord; crosses: FormedWord[] };

// assumes the board already has the placed tiles set for the purpose of this function
export function getPossibleWord(
  board: Board,
  direction: Direction,
  start: Coord,
  placedTiles: PlacedTile[]
): FormedWord {
  const wordCoords: Coord[] = [];
  let word = '';
  let includesNewTile = false;

  let currentCoord = { ...start };

  while (true) {
    const cell = getCell(board, currentCoord);

    if (cell.tile) {
      wordCoords.push(currentCoord);
      word += cell.tile.letter;

      if (
        placedTiles.some(
          (pt) => pt.coord.row === currentCoord.row && pt.coord.col === currentCoord.col
        )
      ) {
        includesNewTile = true;
      }
    } else {
      break;
    }

    if (direction === 'horizontal') {
      currentCoord = { row: currentCoord.row, col: currentCoord.col + 1 };
    } else {
      currentCoord = { row: currentCoord.row + 1, col: currentCoord.col };
    }
  }

  currentCoord = { ...start };

  while (true) {

    if (direction === 'horizontal') {
      currentCoord = { row: currentCoord.row, col: currentCoord.col - 1 };
    } else {
      currentCoord = { row: currentCoord.row - 1, col: currentCoord.col };
    }

    if (!inBounds(board, currentCoord)) {
      break;
    }

    const cell = getCell(board, currentCoord);

    if (cell.tile) {
      wordCoords.unshift(currentCoord);
      word = cell.tile.letter + word;

      if (
        placedTiles.some(
          (pt) => pt.coord.row === currentCoord.row && pt.coord.col === currentCoord.col
        )
      ) {
        includesNewTile = true;
      }
    } else {
      break;
    }
  }
  return { coords: wordCoords, word, includesNewTile };
}

// assume board has the placed tiles already set for the purpose of this function
export function getFormedWords(
  board: Board,
  direction: Direction,
  start: Coord,
  placedTiles: PlacedTile[],
): FormedWords {

  let tempBoard = board;
  for (const placedTile of placedTiles) {
    tempBoard = setTile(tempBoard, placedTile.coord, placedTile.tile);
  }

  const mainWord = getPossibleWord(board, direction, start, placedTiles);
  const crossWords: FormedWord[] = [];
  for (const placedTile of placedTiles) {
    const crossDirection = direction === 'horizontal' ? 'vertical' : 'horizontal'
    const crossWord = getPossibleWord(board, crossDirection, placedTile.coord, placedTiles);
    if (crossWord.word.length > 1) {
      crossWords.push(crossWord);
    }
  }

  return { main: mainWord, crosses: crossWords };
}
