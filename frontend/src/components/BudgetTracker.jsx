import React, { useMemo } from "react";
import "./BudgetTracker.css";

function BudgetTracker({ budgetLimit, tasks }) {
  const { totalCost, percentUsed, remaining } = useMemo(() => {
    const total = tasks.reduce(
      (sum, task) => sum + (Number(task.cost) || 0),
      0
    );
    const pct = Math.min(100, Math.round((total / budgetLimit) * 100));
    return {
      totalCost: total,
      percentUsed: Number.isNaN(pct) ? 0 : pct,
      remaining: Math.max(0, budgetLimit - total),
    };
  }, [tasks, budgetLimit]);

  return (
    <div className="budget-card">
      <div className="budget-header">
        <div>
          <p className="eyebrow">Budget Tracker</p>
          <h2>Budget Utilization</h2>
        </div>
        <div className="pill">${budgetLimit.toLocaleString()} cap</div>
      </div>

      <div className="progress-shell">
        <div className="progress-bar" style={{ width: `${percentUsed}%` }} />
        <div className="progress-glow" style={{ left: `${percentUsed}%` }} />
      </div>

      <div className="budget-stats">
        <div>
          <p className="label">Used</p>
          <strong>${totalCost.toLocaleString()}</strong>
        </div>
        <div>
          <p className="label">Remaining</p>
          <strong>${remaining.toLocaleString()}</strong>
        </div>
        <div>
          <p className="label">Fill</p>
          <strong>{percentUsed}%</strong>
        </div>
      </div>

      <div className="budget-legend">
        <span className="dot" />
        <p>
          Progress rises as you add tasks with costs. Keep within the cap for a
          healthy event margin.
        </p>
      </div>
    </div>
  );
}

export default BudgetTracker;
