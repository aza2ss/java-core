import { foundationDepth } from './reading-depth-foundations.mjs';
import { objectDepth } from './reading-depth-objects.mjs';

export const readingDepth = { ...foundationDepth, ...objectDepth };
