import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import PropTypes from 'prop-types';

const MACROS = [
  { key: 'protein', label: 'Protein', color: '#FF7A00' },
  { key: 'carbs', label: 'Carbs', color: '#6ea8fe' },
  { key: 'fat', label: 'Fat', color: '#2ecc71' },
];

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0].payload;
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-card)] px-3 py-2 shadow-lg">
      <p className="text-xs text-[var(--color-text-muted)]">{entry.label}</p>
      <p className="text-sm font-semibold text-[var(--color-text)]">{entry.value}g</p>
    </div>
  );
}

function MacroBreakdown({ totals, targets, percentOfTarget }) {
  const chartData = useMemo(() => {
    const total = totals.protein + totals.carbs + totals.fat;
    if (total === 0) return MACROS.map((m) => ({ ...m, value: 1, isEmpty: true }));
    return MACROS.map((m) => ({ ...m, value: totals[m.key], isEmpty: false }));
  }, [totals]);

  const isEmpty = totals.protein === 0 && totals.carbs === 0 && totals.fat === 0;

  return (
    <div className="surface-card flex flex-col gap-5 p-5 sm:p-6">
      <h3 className="text-base font-semibold text-[var(--color-text)] sm:text-lg">
        Macro Breakdown
      </h3>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <div className="relative h-44 w-44 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={72}
                paddingAngle={isEmpty ? 0 : 3}
                dataKey="value"
                startAngle={90}
                endAngle={-270}
                isAnimationActive
                animationDuration={500}
                animationEasing="ease-out"
              >
                {chartData.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={entry.isEmpty ? 'var(--color-surface)' : entry.color}
                    stroke="none"
                  />
                ))}
              </Pie>
              {!isEmpty && <Tooltip content={<CustomTooltip />} />}
            </PieChart>
          </ResponsiveContainer>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xl font-bold text-[var(--color-text)]">{totals.calories}</span>
            <span className="text-xs text-[var(--color-text-muted)]">kcal</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 w-full">
          {MACROS.map((macro) => {
            const consumed = totals[macro.key];
            const target = targets[`${macro.key}Target`];
            const percent = percentOfTarget[macro.key];
            return (
              <div key={macro.key} className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: macro.color }} />
                    <span className="text-sm text-[var(--color-text-secondary)]">{macro.label}</span>
                  </div>
                  <span className="text-sm font-medium text-[var(--color-text)]">
                    {consumed}g
                    {target > 0 && (
                      <span className="text-[var(--color-text-muted)]"> / {target}g</span>
                    )}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface)]">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.min(100, percent)}%`,
                      backgroundColor: macro.color,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

MacroBreakdown.propTypes = {
  totals: PropTypes.shape({
    calories: PropTypes.number.isRequired,
    protein: PropTypes.number.isRequired,
    carbs: PropTypes.number.isRequired,
    fat: PropTypes.number.isRequired,
  }).isRequired,
  targets: PropTypes.shape({
    proteinTarget: PropTypes.number.isRequired,
    carbsTarget: PropTypes.number.isRequired,
    fatTarget: PropTypes.number.isRequired,
  }).isRequired,
  percentOfTarget: PropTypes.shape({
    protein: PropTypes.number.isRequired,
    carbs: PropTypes.number.isRequired,
    fat: PropTypes.number.isRequired,
  }).isRequired,
};

export default MacroBreakdown;