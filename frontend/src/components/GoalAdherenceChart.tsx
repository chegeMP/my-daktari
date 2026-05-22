export function GoalAdherenceChart({
  onGoal,
  overGoal,
  noData,
  periodDays,
}: {
  onGoal: number;
  overGoal: number;
  noData: number;
  periodDays: number;
}) {
  const logged = onGoal + overGoal;
  const onPct = logged > 0 ? Math.round((onGoal / logged) * 100) : 0;
  const overPct = logged > 0 ? Math.round((overGoal / logged) * 100) : 0;
  const emptyPct = Math.round((noData / periodDays) * 100);

  return (
    <div className="goal-adherence" role="img" aria-label="Goal adherence breakdown">
      <div className="goal-adherence-bar" aria-hidden>
        {onGoal > 0 && (
          <span
            className="goal-adherence-seg on"
            style={{ width: `${(onGoal / periodDays) * 100}%` }}
          />
        )}
        {overGoal > 0 && (
          <span
            className="goal-adherence-seg over"
            style={{ width: `${(overGoal / periodDays) * 100}%` }}
          />
        )}
        {noData > 0 && (
          <span
            className="goal-adherence-seg empty"
            style={{ width: `${(noData / periodDays) * 100}%` }}
          />
        )}
      </div>
      <ul className="goal-adherence-legend">
        <li>
          <span className="goal-adherence-dot on" aria-hidden />
          On or under goal
          <strong>
            {onGoal} day{onGoal === 1 ? "" : "s"} ({onPct}% of logged)
          </strong>
        </li>
        <li>
          <span className="goal-adherence-dot over" aria-hidden />
          Over goal
          <strong>
            {overGoal} day{overGoal === 1 ? "" : "s"} ({overPct}% of logged)
          </strong>
        </li>
        <li>
          <span className="goal-adherence-dot empty" aria-hidden />
          No meals logged
          <strong>
            {noData} day{noData === 1 ? "" : "s"} ({emptyPct}% of period)
          </strong>
        </li>
      </ul>
    </div>
  );
}
