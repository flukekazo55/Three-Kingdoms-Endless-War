import { createGame } from '@tks/game-engine';

const parent = document.getElementById('game');
if (!parent) throw new Error('#game element missing');

createGame({ parent, dev: import.meta.env.DEV });
