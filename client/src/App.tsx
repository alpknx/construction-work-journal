import { useState, useEffect, useCallback } from 'react';
import { WorkLog, WorkType, WorkLogDto, SortOrder } from './types';
import { api } from './api';
import { WorkLogForm } from './components/WorkLogForm';
import { WorkLogTable } from './components/WorkLogTable';

export function App() {
  const [logs, setLogs] = useState<WorkLog[]>([]);
  const [workTypes, setWorkTypes] = useState<WorkType[]>([]);
  const [sort, setSort] = useState<SortOrder>('desc');
  const [filterDate, setFilterDate] = useState('');
  const [editTarget, setEditTarget] = useState<WorkLog | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchLogs = useCallback(async () => {
    try {
      const data = await api.getWorkLogs({ date: filterDate || undefined, sort });
      setLogs(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки');
    }
  }, [filterDate, sort]);

  useEffect(() => {
    api.getWorkTypes().then(setWorkTypes).catch(console.error);
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const handleSubmit = async (data: WorkLogDto) => {
    if (editTarget) {
      await api.updateWorkLog(editTarget.id, data);
      setEditTarget(null);
    } else {
      await api.createWorkLog(data);
    }
    await fetchLogs();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Удалить запись?')) return;
    await api.deleteWorkLog(id);
    await fetchLogs();
  };

  return (
    <div className="app">
      <header className="header">
        <h1 className="header__title">📋 Журнал работ</h1>
      </header>

      <main className="main">
        <WorkLogForm
          workTypes={workTypes}
          editTarget={editTarget}
          onSubmit={handleSubmit}
          onCancel={() => setEditTarget(null)}
        />

        {error && <div className="error-banner">{error}</div>}

        <WorkLogTable
          logs={logs}
          sort={sort}
          filterDate={filterDate}
          onSortToggle={() => setSort((s) => (s === 'desc' ? 'asc' : 'desc'))}
          onFilterDate={setFilterDate}
          onEdit={setEditTarget}
          onDelete={handleDelete}
        />
      </main>
    </div>
  );
}
