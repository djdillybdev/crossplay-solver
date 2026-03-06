import type { Coord, PlacedTile, Direction } from './types';

export function inferDirection(placedTiles: PlacedTile[]): Direction | null {
  if (placedTiles.length < 2) {
    return null; // Not enough tiles to determine direction
  }

  const rows = new Set(placedTiles.map((placedTile) => placedTile.coord.row));
  const cols = new Set(placedTiles.map((placedTile) => placedTile.coord.col));

  if (rows.size === 1) {
    return 'horizontal';
  } else if (cols.size === 1) {
    return 'vertical';
  } else {
    return null; // Tiles are not aligned
  }
}

export function sortedPlacedTiles(direction: Direction, placedTiles: PlacedTile[]): PlacedTile[] {
  if (direction === 'horizontal') {
    return placedTiles.slice().sort((a, b) => a.coord.col - b.coord.col);
  } else {
    return placedTiles.slice().sort((a, b) => a.coord.row - b.coord.row);
  }
}

export function rangeCovered(
  direction: Direction,
  placedTiles: PlacedTile[]
): { start: Coord; end: Coord } {
  const sortedTiles = sortedPlacedTiles(direction, placedTiles);
  return {
    start: sortedTiles[0].coord,
    end: sortedTiles[sortedTiles.length - 1].coord
  };
}
