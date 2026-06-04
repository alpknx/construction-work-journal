import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import path from 'path';
import { z } from 'zod';
import { pool } from './db';

const app = express();
app.use(cors());
app.use(express.json());

// ── Work types ──────────────────────────────────────────────────────────────

app.get('/api/work-types', async (_req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT id, name FROM work_types ORDER BY name');
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// ── Work logs ───────────────────────────────────────────────────────────────

const WorkLogSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат даты: YYYY-MM-DD'),
  workTypeId: z.number().int().positive('Выберите вид работ'),
  volume: z.number().positive('Объём должен быть положительным'),
  unit: z.string().min(1, 'Укажите единицу измерения'),
  executor: z.string().min(1, 'Укажите ФИО исполнителя'),
});

app.get('/api/work-logs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { date, sort } = req.query as Record<string, string | undefined>;
    const order = sort === 'asc' ? 'ASC' : 'DESC';

    const conditions: string[] = [];
    const params: unknown[] = [];

    if (date) {
      params.push(date);
      conditions.push(`wl.date = $${params.length}`);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const { rows } = await pool.query(
      `SELECT wl.id,
              wl.date,
              wl.work_type_id,
              wt.name AS work_type_name,
              wl.volume,
              wl.unit,
              wl.executor,
              wl.created_at
       FROM work_logs wl
       JOIN work_types wt ON wt.id = wl.work_type_id
       ${where}
       ORDER BY wl.date ${order}, wl.id DESC`,
      params,
    );

    res.json(rows.map(toWorkLog));
  } catch (err) {
    next(err);
  }
});

app.post('/api/work-logs', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = WorkLogSchema.parse(req.body);
    const { rows } = await pool.query(
      `INSERT INTO work_logs (date, work_type_id, volume, unit, executor)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.date, data.workTypeId, data.volume, data.unit, data.executor],
    );
    const { rows: joined } = await pool.query(
      `SELECT wl.*, wt.name AS work_type_name
       FROM work_logs wl JOIN work_types wt ON wt.id = wl.work_type_id
       WHERE wl.id = $1`,
      [rows[0].id],
    );
    res.status(201).json(toWorkLog(joined[0]));
  } catch (err) {
    next(err);
  }
});

app.put('/api/work-logs/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    const data = WorkLogSchema.parse(req.body);
    const { rows } = await pool.query(
      `UPDATE work_logs
       SET date = $1, work_type_id = $2, volume = $3, unit = $4, executor = $5
       WHERE id = $6
       RETURNING id`,
      [data.date, data.workTypeId, data.volume, data.unit, data.executor, id],
    );
    if (!rows.length) {
      res.status(404).json({ error: 'Запись не найдена' });
      return;
    }
    const { rows: joined } = await pool.query(
      `SELECT wl.*, wt.name AS work_type_name
       FROM work_logs wl JOIN work_types wt ON wt.id = wl.work_type_id
       WHERE wl.id = $1`,
      [id],
    );
    res.json(toWorkLog(joined[0]));
  } catch (err) {
    next(err);
  }
});

app.delete('/api/work-logs/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = parseInt(req.params.id, 10);
    await pool.query('DELETE FROM work_logs WHERE id = $1', [id]);
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

// ── Static (production build) ────────────────────────────────────────────────

const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));
app.get('*', (_req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// ── Error handler ────────────────────────────────────────────────────────────

app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ error: 'Ошибка валидации', details: err.errors });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));

// ── Helpers ──────────────────────────────────────────────────────────────────

function toWorkLog(row: Record<string, unknown>) {
  return {
    id: row.id,
    date: (row.date as Date).toISOString().slice(0, 10),
    workTypeId: row.work_type_id,
    workTypeName: row.work_type_name,
    volume: Number(row.volume),
    unit: row.unit,
    executor: row.executor,
    createdAt: row.created_at,
  };
}
