import { getCell } from './board';
import type { Board, Bonus, Letter, PlacedTile } from './types.ts';
import type { FormedWord, FormedWords } from './words.ts';

export function getLetterScore(letter: Letter): number {
  // TODO: Implement letter scoring based on crossplay rules
  return 1; // Placeholder score for all letters
}

export function getWordScore(board: Board, formedWord: FormedWord, placedTiles: PlacedTile[]): number {

  const wordCoords = formedWord.coords;

  const bonusMultipliers: Bonus[] = [];

  let wordScore = 0;

  for (const coord of wordCoords) {
    let cell = getCell(board, coord);
    let tile = cell.tile;
    let letter = tile ? tile.letter : null;
    let bonus = cell.bonus;
    if (!letter) {
      for (const pt of placedTiles) {
        if (pt.coord.row === coord.row && pt.coord.col === coord.col) {
          tile = pt.tile;
          letter = tile.letter;
          break;
        }
      }
    }

    let letterScore = letter ? getLetterScore(letter) : 0;
    if (bonus) {
      letterScore *= bonus === 'DL' ? 2 : bonus === 'TL' ? 3 : 1;
    }

    if (tile?.isBlank) {
      letterScore = 0; // Blank tiles have no score
    }

    bonusMultipliers.push(bonus);

    wordScore += letterScore;

  }

  for (const bonus of bonusMultipliers) {
    if (bonus === 'DW') {
      wordScore *= 2;
    }
    else if (bonus === 'TW') {
      wordScore *= 3;
    }
  }

  return wordScore;

}

export function getMoveScore(board: Board, formedWords: FormedWords, placedTiles: PlacedTile[]): number {

  let totalScore = 0;
  const mainWordScore = getWordScore(board, formedWords.main, placedTiles);

  totalScore += mainWordScore;

  for (const crossWord of formedWords.crosses) {
    const crossWordScore = getWordScore(board, crossWord, placedTiles);
    totalScore += crossWordScore;
  }

  if (placedTiles.length === 7) {
    totalScore += 40; // Bonus for using all 7 tiles
  }

  return totalScore;

}
