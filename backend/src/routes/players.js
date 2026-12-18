import { Router } from 'express';
import { getPlayerAnalysis } from '../services/playerService.js';

const router = Router();

router.get('/:steamId', async (req, res, next) => {
  try {
    res.json(await getPlayerAnalysis(req.params.steamId));
  } catch (err) {
    next(err);
  }
});

router.get('/:steamId/matches', async (req, res, next) => {
  try {
    const result = await getPlayerAnalysis(req.params.steamId);
    res.json(result.matches);
  } catch (err) {
    next(err);
  }
});

router.get('/:steamId/metrics', async (req, res, next) => {
  try {
    const result = await getPlayerAnalysis(req.params.steamId);
    res.json(result.metrics);
  } catch (err) {
    next(err);
  }
});

router.get('/:steamId/verdict', async (req, res, next) => {
  try {
    const result = await getPlayerAnalysis(req.params.steamId);
    res.json(result.verdict);
  } catch (err) {
    next(err);
  }
});

export default router;
