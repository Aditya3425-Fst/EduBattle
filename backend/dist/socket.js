import { Server } from "socket.io";
import { findOrCreateRoom, getRoom, startGame, submitAnswer, moveToExplanation, nextQuestion, simulateBotAnswers, leaveRoom, } from "./game/gameManager.js";
const QUESTION_DURATION_MS = 10000;
const EXPLANATION_DURATION_MS = 5000;
export function setupSocket(httpServer) {
    const io = new Server(httpServer, {
        cors: { origin: "*" },
    });
    io.on("connection", (socket) => {
        socket.on("join_battle", async (data) => {
            const { username, class: classNum, subject, chapter } = data;
            if (!username || classNum == null || !subject || !chapter) {
                socket.emit("error", { message: "Missing join data" });
                return;
            }
            const { roomId, isNew } = findOrCreateRoom(classNum, subject, chapter, socket.id, username);
            socket.join(roomId);
            const room = getRoom(roomId);
            if (!room)
                return;
            socket.emit("joined_room", {
                roomId,
                isNew,
                teamA: room.teamA,
                teamB: room.teamB,
                score: room.score,
            });
            io.to(roomId).emit("room_updated", {
                teamA: room.teamA,
                teamB: room.teamB,
                score: room.score,
            });
            const total = room.teamA.length + room.teamB.length;
            if (total >= 2 && !room.questions.length) {
                const started = await startGame(roomId);
                if (started) {
                    io.to(roomId).emit("game_started", {
                        question: started.questions[0],
                        questionIndex: 0,
                        score: started.score,
                        teamA: started.teamA,
                        teamB: started.teamB,
                        timeLeft: QUESTION_DURATION_MS / 1000,
                    });
                    const startTime = Date.now();
                    const timer = setInterval(() => {
                        const elapsed = Date.now() - startTime;
                        const left = Math.max(0, Math.ceil((QUESTION_DURATION_MS - elapsed) / 1000));
                        io.to(roomId).emit("timer", { timeLeft: left });
                    }, 500);
                    setTimeout(() => {
                        clearInterval(timer);
                        const r = getRoom(roomId);
                        if (r && r.status === "question") {
                            moveToExplanation(roomId);
                            io.to(roomId).emit("show_explanation", {
                                question: r.questions[r.currentQuestionIndex],
                                score: r.score,
                                teamA: r.teamA,
                                teamB: r.teamB,
                            });
                            simulateBotAnswers(roomId, () => { });
                            setTimeout(() => {
                                const next = nextQuestion(roomId);
                                if (next) {
                                    if (next.status === "finished") {
                                        io.to(roomId).emit("game_ended", {
                                            winner: next.winner,
                                            teamA: next.teamA,
                                            teamB: next.teamB,
                                            score: next.score,
                                            explanationQueue: next.explanationQueue,
                                        });
                                    }
                                    else {
                                        io.to(roomId).emit("next_question", {
                                            question: next.questions[next.currentQuestionIndex],
                                            questionIndex: next.currentQuestionIndex,
                                            score: next.score,
                                            teamA: next.teamA,
                                            teamB: next.teamB,
                                            timeLeft: QUESTION_DURATION_MS / 1000,
                                        });
                                        scheduleQuestionTimer(io, roomId, next.currentQuestionIndex);
                                    }
                                }
                            }, EXPLANATION_DURATION_MS);
                        }
                    }, QUESTION_DURATION_MS);
                    simulateBotAnswers(roomId, (playerId, optionIndex) => {
                        io.to(roomId).emit("answer_received", { playerId, optionIndex, score: getRoom(roomId)?.score ?? 0, teamA: getRoom(roomId)?.teamA ?? [], teamB: getRoom(roomId)?.teamB ?? [] });
                    });
                }
            }
        });
        socket.on("submit_answer", (data) => {
            const { roomId, optionIndex } = data;
            const result = submitAnswer(roomId, socket.id, optionIndex);
            if (!result)
                return;
            const { room, correct } = result;
            socket.emit("answer_result", { correct });
            io.to(roomId).emit("answer_received", {
                playerId: socket.id,
                optionIndex,
                score: room.score,
                teamA: room.teamA,
                teamB: room.teamB,
            });
        });
        socket.on("disconnect", () => {
            leaveRoom(socket.id);
        });
    });
}
function scheduleQuestionTimer(io, roomId, questionIndex) {
    const startTime = Date.now();
    const timer = setInterval(() => {
        const elapsed = Date.now() - startTime;
        const left = Math.max(0, Math.ceil((QUESTION_DURATION_MS - elapsed) / 1000));
        io.to(roomId).emit("timer", { timeLeft: left });
    }, 500);
    setTimeout(() => {
        clearInterval(timer);
        const room = getRoom(roomId);
        if (!room || room.status !== "question" || room.currentQuestionIndex !== questionIndex)
            return;
        moveToExplanation(roomId);
        const r = getRoom(roomId);
        if (!r)
            return;
        io.to(roomId).emit("show_explanation", {
            question: r.questions[r.currentQuestionIndex],
            score: r.score,
            teamA: r.teamA,
            teamB: r.teamB,
        });
        simulateBotAnswers(roomId, () => { });
        setTimeout(() => {
            const next = nextQuestion(roomId);
            if (!next)
                return;
            if (next.status === "finished") {
                io.to(roomId).emit("game_ended", {
                    winner: next.winner,
                    teamA: next.teamA,
                    teamB: next.teamB,
                    score: next.score,
                    explanationQueue: next.explanationQueue,
                });
            }
            else {
                io.to(roomId).emit("next_question", {
                    question: next.questions[next.currentQuestionIndex],
                    questionIndex: next.currentQuestionIndex,
                    score: next.score,
                    teamA: next.teamA,
                    teamB: next.teamB,
                    timeLeft: QUESTION_DURATION_MS / 1000,
                });
                scheduleQuestionTimer(io, roomId, next.currentQuestionIndex);
                simulateBotAnswers(roomId, (playerId, optionIndex) => {
                    io.to(roomId).emit("answer_received", { playerId, optionIndex, score: getRoom(roomId)?.score ?? 0, teamA: getRoom(roomId)?.teamA ?? [], teamB: getRoom(roomId)?.teamB ?? [] });
                });
            }
        }, EXPLANATION_DURATION_MS);
    }, QUESTION_DURATION_MS);
}
