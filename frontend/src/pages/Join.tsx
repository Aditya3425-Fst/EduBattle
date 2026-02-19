import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createSocket, setGameSocket } from "../socket";
import "../styles/Join.css";

const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SUBJECTS = ["Maths", "Science", "English"];
const CHAPTERS: Record<string, string[]> = {
  Maths: ["Lines & Angles", "Integers", "Fractions", "Decimals", "Algebra"],
  Science: ["Living Organisms", "Light", "Motion", "Electricity", "Matter"],
  English: ["Grammar", "Comprehension", "Writing", "Vocabulary", "Literature"],
};

export default function Join() {
  const [username, setUsername] = useState("");
  const [classNum, setClassNum] = useState(6);
  const [subject, setSubject] = useState("Maths");
  const [chapter, setChapter] = useState("Lines & Angles");
  const [joining, setJoining] = useState(false);
  const navigate = useNavigate();

  const handleJoin = () => {
    const name = username.trim();
    if (!name) return;
    setJoining(true);
    const socket = createSocket();
    setGameSocket(socket);
    socket.on("joined_room", (data: { roomId: string; teamA: unknown[]; teamB: unknown[] }) => {
      setJoining(false);
      navigate("/game", {
        state: {
          roomId: data.roomId,
          username: name,
          classNum,
          subject,
          chapter,
          teamA: data.teamA,
          teamB: data.teamB,
        },
      });
    });
    socket.on("error", () => {
      setJoining(false);
    });
    socket.on("connect", () => {
      socket.emit("join_battle", {
        username: name,
        class: classNum,
        subject,
        chapter,
      });
    });
  };

  return (
    <div className="join-page">
      <div className="join-card">
        <h1 className="join-title">EduBattle</h1>
        <p className="join-subtitle">Study by Competing</p>
        <div className="join-form">
          <label>
            Username
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              maxLength={30}
            />
          </label>
          <label>
            Class
            <select value={classNum} onChange={(e) => setClassNum(Number(e.target.value))}>
              {CLASSES.map((c) => (
                <option key={c} value={c}>
                  Class {c}
                </option>
              ))}
            </select>
          </label>
          <label>
            Subject
            <select value={subject} onChange={(e) => setSubject(e.target.value)}>
              {SUBJECTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label>
            Chapter
            <select value={chapter} onChange={(e) => setChapter(e.target.value)}>
              {(CHAPTERS[subject] || CHAPTERS.Maths).map((ch) => (
                <option key={ch} value={ch}>
                  {ch}
                </option>
              ))}
            </select>
          </label>
          <button
            className="join-button"
            onClick={handleJoin}
            disabled={joining || !username.trim()}
          >
            {joining ? "Joining…" : "Join Battle"}
          </button>
        </div>
      </div>
    </div>
  );
}
