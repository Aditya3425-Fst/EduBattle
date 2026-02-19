import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getGameSocket } from "../socket";
import TugBar from "../components/TugBar";
import "../styles/Game.css";

type Player = { id: string; username: string; team: "A" | "B"; score: number; isBot?: boolean };

type QuestionData = {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
};

type ExplanationItem = { question: string; explanation: string; correctAnswer: number };

export default function Game() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as {
    roomId?: string;
    username?: string;
    teamA?: Player[];
    teamB?: Player[];
  } | null;

  const [roomId, setRoomId] = useState<string | null>(state?.roomId ?? null);
  const [teamA, setTeamA] = useState<Player[]>(state?.teamA ?? []);
  const [teamB, setTeamB] = useState<Player[]>(state?.teamB ?? []);
  const [score, setScore] = useState(0);
  const [phase, setPhase] = useState<"waiting" | "question" | "explanation" | "result">("waiting");
  const [currentQuestion, setCurrentQuestion] = useState<QuestionData | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [answerCorrect, setAnswerCorrect] = useState<boolean | null>(null);
  const [explanationData, setExplanationData] = useState<QuestionData | null>(null);
  const [winner, setWinner] = useState<"A" | "B" | null>(null);
  const [explanationQueue, setExplanationQueue] = useState<ExplanationItem[]>([]);

  const socket = getGameSocket();

  useEffect(() => {
    if (!state?.roomId || !socket) {
      navigate("/", { replace: true });
      return;
    }
    setRoomId(state.roomId);

    socket.on("room_updated", (data: { teamA: Player[]; teamB: Player[]; score: number }) => {
      setTeamA(data.teamA);
      setTeamB(data.teamB);
      setScore(data.score);
    });

    socket.on("game_started", (data: { question: QuestionData; questionIndex: number; score: number; teamA: Player[]; teamB: Player[]; timeLeft: number }) => {
      setPhase("question");
      setCurrentQuestion(data.question);
      setQuestionIndex(data.questionIndex);
      setScore(data.score);
      setTeamA(data.teamA);
      setTeamB(data.teamB);
      setTimeLeft(data.timeLeft);
      setSelectedOption(null);
      setAnswered(false);
      setAnswerCorrect(null);
    });

    socket.on("timer", (data: { timeLeft: number }) => {
      setTimeLeft(data.timeLeft);
    });

    socket.on("answer_received", (data: { score: number; teamA: Player[]; teamB: Player[] }) => {
      setScore(data.score);
      setTeamA(data.teamA);
      setTeamB(data.teamB);
    });

    socket.on("answer_result", (data: { correct: boolean }) => {
      setAnswerCorrect(data.correct);
      setAnswered(true);
    });

    socket.on("show_explanation", (data: { question: QuestionData; score: number; teamA: Player[]; teamB: Player[] }) => {
      setPhase("explanation");
      setExplanationData(data.question);
      setScore(data.score);
      setTeamA(data.teamA);
      setTeamB(data.teamB);
      setSelectedOption(null);
      setAnswered(false);
      setAnswerCorrect(null);
    });

    socket.on("next_question", (data: { question: QuestionData; questionIndex: number; score: number; teamA: Player[]; teamB: Player[]; timeLeft: number }) => {
      setPhase("question");
      setCurrentQuestion(data.question);
      setExplanationData(null);
      setQuestionIndex(data.questionIndex);
      setScore(data.score);
      setTeamA(data.teamA);
      setTeamB(data.teamB);
      setTimeLeft(data.timeLeft);
      setSelectedOption(null);
      setAnswered(false);
    });

    socket.on("game_ended", (data: { winner: "A" | "B"; teamA: Player[]; teamB: Player[]; score: number; explanationQueue: ExplanationItem[] }) => {
      setPhase("result");
      setWinner(data.winner);
      setTeamA(data.teamA);
      setTeamB(data.teamB);
      setScore(data.score);
      setExplanationQueue(data.explanationQueue);
      setCurrentQuestion(null);
      setExplanationData(null);
    });

    return () => {
      socket.off("room_updated");
      socket.off("game_started");
      socket.off("timer");
      socket.off("answer_received");
      socket.off("answer_result");
      socket.off("show_explanation");
      socket.off("next_question");
      socket.off("game_ended");
    };
  }, [state?.roomId, socket, navigate]);

  const handleSubmitAnswer = (optionIndex: number) => {
    if (!roomId || answered) return;
    setSelectedOption(optionIndex);
    socket?.emit("submit_answer", { roomId, optionIndex });
  };

  if (!roomId) return null;

  return (
    <div className="game-page">
      <header className="game-header">
        <h1 className="game-title">EduBattle</h1>
        <div className="game-teams">
          <div className="team-block team-a">
            <span className="team-name">Team A</span>
            <div className="player-list">
              {teamA.map((p) => (
                <span key={p.id} className="player-tag">{p.username}</span>
              ))}
            </div>
          </div>
          <div className="team-block team-b">
            <span className="team-name">Team B</span>
            <div className="player-list">
              {teamB.map((p) => (
                <span key={p.id} className="player-tag">{p.username}</span>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="game-main">
        <TugBar score={score} />

        {phase === "waiting" && (
          <div className="waiting-card">
            <p>Waiting for players…</p>
            <p className="waiting-hint">Share this battle: open another tab and join with the same class, subject & chapter.</p>
          </div>
        )}

        {phase === "question" && currentQuestion && (
          <div className="question-card">
            <div className="timer-ring" data-active={timeLeft <= 5}>
              <span className="timer-value">{timeLeft}</span>
            </div>
            <p className="question-index">Question {questionIndex + 1}</p>
            <h2 className="question-text">{currentQuestion.question}</h2>
            <div className="options-list">
              {currentQuestion.options.map((opt, i) => (
                <button
                  key={i}
                  className={`option-btn ${selectedOption === i ? "selected" : ""}`}
                  onClick={() => handleSubmitAnswer(i)}
                  disabled={answered}
                >
                  {opt}
                </button>
              ))}
            </div>
            {answered && answerCorrect !== null && (
              <p className={`feedback ${answerCorrect ? "correct" : "wrong"}`}>
                {answerCorrect ? "Correct!" : "Wrong."}
              </p>
            )}
          </div>
        )}

        {phase === "explanation" && explanationData && (
          <div className="explanation-card">
            <h3>Explanation</h3>
            <p className="explanation-question">{explanationData.question}</p>
            <p className="explanation-text">{explanationData.explanation}</p>
            <p className="explanation-correct">
              Correct: {explanationData.options[explanationData.correctAnswer]}
            </p>
          </div>
        )}

        {phase === "result" && (
          <div className="result-card">
            <h2 className={`winner-banner ${winner === "A" ? "team-a" : "team-b"}`}>
              Team {winner} wins!
            </h2>
            <div className="score-table">
              <div className="score-row header">
                <span>Player</span>
                <span>Team</span>
                <span>Score</span>
              </div>
              {[...teamA, ...teamB].map((p) => (
                <div key={p.id} className="score-row">
                  <span>{p.username}</span>
                  <span>Team {p.team}</span>
                  <span>{p.score}</span>
                </div>
              ))}
            </div>
            {explanationQueue.length > 0 && (
              <div className="review-section">
                <h3>Mistakes & review</h3>
                <ul className="explanation-list">
                  {explanationQueue.map((item, i) => (
                    <li key={i}>
                      <strong>{item.question}</strong>
                      <p>{item.explanation}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button className="back-btn" onClick={() => navigate("/")}>
              Back to Join
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
