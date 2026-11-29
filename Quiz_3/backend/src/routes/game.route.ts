import { Router } from 'express';
import {
  allGames,
  createGame,
  detailGame,
  updateGame,
  deleteGame
} from '../controllers/game.controller.js';

const router = Router();

router.get('/', allGames);
router.post('/', createGame);
router.get('/:id', detailGame);
router.put('/:id', updateGame);
router.delete('/:id', deleteGame);

export default router;
