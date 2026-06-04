import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { WorkLog, WorkType, WorkLogDto } from '../types';

const UNITS = ['м²', 'м³', 'пм', 'шт', 'кг', 'т', 'компл'];

const schema = z.object({
  date: z.string().min(1, 'Обязательное поле'),
  workTypeId: z.coerce.number().min(1, 'Выберите вид работ'),
  volume: z.coerce.number({ invalid_type_error: 'Введите число' }).positive('Должно быть > 0'),
  unit: z.string().min(1, 'Выберите единицу'),
  executor: z.string().min(1, 'Обязательное поле').max(200),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  workTypes: WorkType[];
  editTarget: WorkLog | null;
  onSubmit: (data: WorkLogDto) => Promise<void>;
  onCancel: () => void;
}

export function WorkLogForm({ workTypes, editTarget, onSubmit, onCancel }: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { unit: 'м²' },
  });

  useEffect(() => {
    if (editTarget) {
      reset({
        date: editTarget.date,
        workTypeId: editTarget.workTypeId,
        volume: editTarget.volume,
        unit: editTarget.unit,
        executor: editTarget.executor,
      });
    } else {
      reset({ date: '', workTypeId: 0, volume: undefined, unit: 'м²', executor: '' });
    }
  }, [editTarget, reset]);

  const submit = handleSubmit(async (values) => {
    await onSubmit(values);
    reset();
  });

  return (
    <form onSubmit={submit} className="form">
      <h2 className="form__title">{editTarget ? 'Редактировать запись' : 'Новая запись'}</h2>

      <div className="form__grid">
        <label className="field">
          <span className="field__label">Дата</span>
          <input type="date" {...register('date')} className="field__input" />
          {errors.date && <span className="field__error">{errors.date.message}</span>}
        </label>

        <label className="field">
          <span className="field__label">Вид работ</span>
          <select {...register('workTypeId')} className="field__input">
            <option value={0}>— выберите —</option>
            {workTypes.map((wt) => (
              <option key={wt.id} value={wt.id}>{wt.name}</option>
            ))}
          </select>
          {errors.workTypeId && <span className="field__error">{errors.workTypeId.message}</span>}
        </label>

        <label className="field">
          <span className="field__label">Объём</span>
          <input
            type="number"
            step="0.01"
            min="0"
            {...register('volume')}
            className="field__input"
            placeholder="0.00"
          />
          {errors.volume && <span className="field__error">{errors.volume.message}</span>}
        </label>

        <label className="field">
          <span className="field__label">Единица</span>
          <select {...register('unit')} className="field__input">
            {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
          </select>
          {errors.unit && <span className="field__error">{errors.unit.message}</span>}
        </label>

        <label className="field field--full">
          <span className="field__label">ФИО исполнителя</span>
          <input
            type="text"
            {...register('executor')}
            className="field__input"
            placeholder="Иванов И.И."
          />
          {errors.executor && <span className="field__error">{errors.executor.message}</span>}
        </label>
      </div>

      <div className="form__actions">
        <button type="submit" className="btn btn--primary" disabled={isSubmitting}>
          {isSubmitting ? 'Сохранение…' : editTarget ? 'Сохранить' : 'Добавить'}
        </button>
        {editTarget && (
          <button type="button" className="btn btn--ghost" onClick={onCancel}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
