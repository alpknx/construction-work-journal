import { WorkLog, SortOrder } from '../types';

interface Props {
  logs: WorkLog[];
  sort: SortOrder;
  filterDate: string;
  onSortToggle: () => void;
  onFilterDate: (date: string) => void;
  onEdit: (log: WorkLog) => void;
  onDelete: (id: number) => void;
}

export function WorkLogTable({
  logs,
  sort,
  filterDate,
  onSortToggle,
  onFilterDate,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="table-wrap">
      <div className="table-toolbar">
        <label className="filter">
          <span className="filter__label">Фильтр по дате:</span>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => onFilterDate(e.target.value)}
            className="field__input filter__input"
          />
          {filterDate && (
            <button className="btn btn--ghost btn--sm" onClick={() => onFilterDate('')}>
              ✕
            </button>
          )}
        </label>

        <span className="table-count">{logs.length} записей</span>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th
              className="table__th table__th--sortable"
              onClick={onSortToggle}
              title="Сортировать по дате"
            >
              Дата {sort === 'asc' ? '↑' : '↓'}
            </th>
            <th className="table__th">Вид работ</th>
            <th className="table__th">Объём</th>
            <th className="table__th">Исполнитель</th>
            <th className="table__th table__th--actions" />
          </tr>
        </thead>
        <tbody>
          {logs.length === 0 ? (
            <tr>
              <td colSpan={5} className="table__empty">
                Записей нет
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr key={log.id} className="table__row">
                <td className="table__td">{formatDate(log.date)}</td>
                <td className="table__td">{log.workTypeName}</td>
                <td className="table__td table__td--volume">
                  {log.volume} {log.unit}
                </td>
                <td className="table__td">{log.executor}</td>
                <td className="table__td table__td--actions">
                  <button
                    className="btn btn--ghost btn--sm"
                    onClick={() => onEdit(log)}
                    title="Редактировать"
                  >
                    ✏️
                  </button>
                  <button
                    className="btn btn--danger btn--sm"
                    onClick={() => onDelete(log.id)}
                    title="Удалить"
                  >
                    🗑
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-');
  return `${d}.${m}.${y}`;
}
