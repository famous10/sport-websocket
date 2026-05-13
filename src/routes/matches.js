import { Router } from 'express';
import { db } from '../db/db.js';
import { matches } from '../db/schema.js';
import { eq } from 'drizzle-orm';

const router = Router();

// GET /matches - get all matches
router.get('/', async (req, res) => {
  try {
    const allMatches = await db.select().from(matches);
    res.json(allMatches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /matches/:id - get a single match
router.get('/:id', async (req, res) => {
  try {
    const match = await db
      .select()
      .from(matches)
      .where(eq(matches.id, Number(req.params.id)));

    if (!match.length) {
      return res.status(404).json({ error: 'Match not found' });
    }

    res.json(match[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /matches - create a new match
router.post('/', async (req, res) => {
  try {
    const { sport, homeTeam, awayTeam, status, startTime, endTime } = req.body;

    const newMatch = await db
      .insert(matches)
      .values({ sport, homeTeam, awayTeam, status, startTime, endTime })
      .returning();

    res.status(201).json(newMatch[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /matches/:id - update a match
router.patch('/:id', async (req, res) => {
  try {
    const updated = await db
      .update(matches)
      .set(req.body)
      .where(eq(matches.id, Number(req.params.id)))
      .returning();

    if (!updated.length) {
      return res.status(404).json({ error: 'Match not found' });
    }

    res.json(updated[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /matches/:id - delete a match
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await db
      .delete(matches)
      .where(eq(matches.id, Number(req.params.id)))
      .returning();

    if (!deleted.length) {
      return res.status(404).json({ error: 'Match not found' });
    }

    res.json({ message: 'Match deleted', match: deleted[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
