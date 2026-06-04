CREATE TABLE IF NOT EXISTS work_types (
  id   SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS work_logs (
  id           SERIAL PRIMARY KEY,
  date         DATE NOT NULL,
  work_type_id INTEGER NOT NULL REFERENCES work_types(id),
  volume       NUMERIC(12, 2) NOT NULL,
  unit         TEXT NOT NULL,
  executor     TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_work_logs_date ON work_logs (date);

INSERT INTO work_types (name) VALUES
  ('Кладка перегородок'),
  ('Монтаж опалубки'),
  ('Бетонирование'),
  ('Армирование'),
  ('Гидроизоляция'),
  ('Монтаж кровли'),
  ('Штукатурные работы'),
  ('Монтаж окон и дверей'),
  ('Электромонтажные работы'),
  ('Сантехнические работы')
ON CONFLICT (name) DO NOTHING;
