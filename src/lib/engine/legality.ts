import type { Board, Coord, Direction, PlacedTile } from './types';
import type { Dictionary } from './dictionary.ts';
import type { FormedWords } from './words.ts';
import { getFormedWords } from './words.ts';
import { getCell, inBounds } from './board.ts';
import { inferDirection, rangeCovered } from './moves.ts';

export type LegalityOk = { ok: true; direction: Direction; start: Coord; end: Coord, words: FormedWords };
export type LegalityError = { ok: false; error: string };
export type LegalityResult = LegalityOk | LegalityError;

export function isConnectedToExistingTiles(board: Board, placedTiles: PlacedTile[]): boolean {
  for (const placedTile of placedTiles) {
    const { row, col } = placedTile.coord;
    const adjacentCoords = [
      { row: row - 1, col }, // Up
      { row: row + 1, col }, // Down
      { row, col: col - 1 }, // Left
      { row, col: col + 1 } // Right
    ];

    for (const adjCoord of adjacentCoords) {
      if (inBounds(board, adjCoord)) {
        const cell = getCell(board, adjCoord);
        if (cell.tile) {
          return true;
        }
      }
    }
  }
  return false;
}

export function checkLegalMove(board: Board, placedTiles: PlacedTile[], dictionary: Dictionary): LegalityResult {
  if (placedTiles.length === 0) {
    return { ok: false, error: 'No tiles placed' };
  }

  const allInBoundsAndFree = placedTiles.every((placedTile) => inBounds(board, placedTile.coord) && getCell(board, placedTile.coord) === null);

  if (!allInBoundsAndFree) {
    return { ok: false, error: 'One or more tiles are out of bounds or are taken' };
  }

  const placedDirection = inferDirection(placedTiles) || 'horizontal';

  const placedTileRange = rangeCovered(placedDirection, placedTiles);

  if (
    placedTileRange.start.row !== placedTileRange.end.row &&
    placedTileRange.start.col !== placedTileRange.end.col
  ) {
    return { ok: false, error: 'Tiles must be in a straight line' };
  }

  if (placedDirection === 'horizontal') {
    for (let col = placedTileRange.start.col; col <= placedTileRange.end.col; col++) {
      const cell = getCell(board, { row: placedTileRange.start.row, col });
      if (
        !cell.tile &&
        !placedTiles.some(
          (pt) => pt.coord.row === placedTileRange.start.row && pt.coord.col === col
        )
      ) {
        return { ok: false, error: 'There cannot be gaps between placed tiles' };
      }
    }
  } else {
    for (let row = placedTileRange.start.row; row <= placedTileRange.end.row; row++) {
      const cell = getCell(board, { row, col: placedTileRange.start.col });
      if (
        !cell.tile &&
        !placedTiles.some(
          (pt) => pt.coord.row === row && pt.coord.col === placedTileRange.start.col
        )
      ) {
        return { ok: false, error: 'There cannot be gaps between placed tiles' };
      }
    }
  }

  const boardCenter = Math.floor(board.size / 2);
  const boardCenterCell = getCell(board, { row: boardCenter, col: boardCenter });
  if (boardCenterCell.tile === null) {
    const coversCenter = placedTiles.some(
      (pt) => pt.coord.row === boardCenter && pt.coord.col === boardCenter
    );
    if (!coversCenter) {
      return { ok: false, error: 'First move must cover the center cell' };
    }
  } else if (!isConnectedToExistingTiles(board, placedTiles)) {
    return { ok: false, error: 'Placed tiles must be adjacent to existing tiles' };
  }

  const formedWords = getFormedWords(board, placedDirection, placedTileRange.start, placedTiles);

  const allWords = [formedWords.main, ...formedWords.crosses];
  const allWordsValid = allWords.every((word) => dictionary.hasWord(word.word));

  if (!allWordsValid) {
    return { ok: false, error: 'One or more formed words are not valid' };
  }

  return {
    ok: true,
    direction: placedDirection,
    start: placedTileRange.start,
    end: placedTileRange.end,
    words: formedWords
  };
}
