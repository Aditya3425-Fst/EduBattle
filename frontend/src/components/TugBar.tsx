import "../styles/TugBar.css";

type Props = {
  score: number; // -100 to 100
};

export default function TugBar({ score }: Props) {
  const percent = Math.max(-100, Math.min(100, score));
  const leftPercent = 50 + percent / 2;

  return (
    <div className="tug-bar-wrap">
      <div className="tug-bar-track">
        <div
          className="tug-bar-fill team-a"
          style={{ width: `${leftPercent}%` }}
        />
        <div className="tug-bar-center" />
        <div
          className="tug-bar-fill team-b"
          style={{ width: `${100 - leftPercent}%` }}
        />
      </div>
      <div className="tug-bar-labels">
        <span className="tug-label team-a">Team A</span>
        <span className="tug-label team-b">Team B</span>
      </div>
    </div>
  );
}
