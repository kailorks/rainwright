import { ochreVale } from './ochre-vale.js';
import { redTables } from './red-tables.js';
import { highTerraces } from './high-terraces.js';

export const BASINS = [ochreVale, redTables, highTerraces];
export const basinCalled = (id) => BASINS.find((b) => b.id === id);
