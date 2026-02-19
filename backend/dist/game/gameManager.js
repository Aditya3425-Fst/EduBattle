import { Question } from "../models/Question.js";
const rooms = new Map();
const playerToRoom = new Map();
const BOT_NAMES = ["StudyBot", "QuizMaster", "BrainyBot", "SmartBot"];
export function createRoom(classNum, subject, chapter, playerId, username) {
    const id = `room_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const room = {
        id,
        class: classNum,
        subject,
        chapter,
        teamA: [{ id: playerId, username, team: "A", score: 0, isBot: false }],
        teamB: [],
        score: 0,
        questions: [],
        currentQuestionIndex: 0,
        answers: new Map(),
        questionStartTime: 0,
        status: "waiting",
        winner: null,
        explanationQueue: [],
    };
    rooms.set(id, room);
    playerToRoom.set(playerId, id);
    return id;
}
export function findOrCreateRoom(classNum, subject, chapter, playerId, username) {
    for (const [rid, room] of rooms) {
        if (room.status === "waiting" &&
            room.class === classNum &&
            room.subject === subject &&
            room.chapter === chapter &&
            room.teamA.length + room.teamB.length < 4) {
            const total = room.teamA.length + room.teamB.length;
            if (total % 2 === 0) {
                room.teamA.push({ id: playerId, username, team: "A", score: 0, isBot: false });
            }
            else {
                room.teamB.push({ id: playerId, username, team: "B", score: 0, isBot: false });
            }
            playerToRoom.set(playerId, rid);
            return { roomId: rid, isNew: false };
        }
    }
    const roomId = createRoom(classNum, subject, chapter, playerId, username);
    return { roomId, isNew: true };
}
function addBots(room) {
    const total = room.teamA.length + room.teamB.length;
    const needed = 4 - total;
    for (let i = 0; i < needed; i++) {
        const botId = `bot_${room.id}_${i}_${Date.now()}`;
        const name = BOT_NAMES[i % BOT_NAMES.length];
        if ((total + i) % 2 === 0) {
            room.teamA.push({ id: botId, username: name, team: "A", score: 0, isBot: true });
        }
        else {
            room.teamB.push({ id: botId, username: name, team: "B", score: 0, isBot: true });
        }
    }
}
export function getRoom(roomId) {
    return rooms.get(roomId);
}
export function getRoomByPlayer(playerId) {
    const rid = playerToRoom.get(playerId);
    return rid ? rooms.get(rid) : undefined;
}
export async function startGame(roomId) {
    const room = rooms.get(roomId);
    if (!room || room.status !== "waiting")
        return null;
    addBots(room);
    const questions = await Question.find({
        class: room.class,
        subject: room.subject,
        chapter: room.chapter,
    })
        .limit(20)
        .lean();
    if (questions.length === 0)
        return null;
    room.questions = questions.map((q) => ({
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
    }));
    room.status = "question";
    room.currentQuestionIndex = 0;
    room.questionStartTime = Date.now();
    room.answers = new Map();
    return room;
}
export function submitAnswer(roomId, playerId, optionIndex) {
    const room = rooms.get(roomId);
    if (!room || room.status !== "question" || room.answers.has(playerId))
        return null;
    const q = room.questions[room.currentQuestionIndex];
    if (!q)
        return null;
    room.answers.set(playerId, optionIndex);
    const correct = optionIndex === q.correctAnswer;
    if (correct) {
        const player = [...room.teamA, ...room.teamB].find((p) => p.id === playerId);
        if (player) {
            player.score += 10;
            room.score += player.team === "A" ? 10 : -10;
        }
    }
    return { room, correct };
}
export function moveToExplanation(roomId) {
    const room = rooms.get(roomId);
    if (!room || room.status !== "question")
        return null;
    const q = room.questions[room.currentQuestionIndex];
    if (q) {
        room.explanationQueue.push({
            question: q.question,
            explanation: q.explanation,
            correctAnswer: q.correctAnswer,
        });
    }
    room.status = "explanation";
    return room;
}
export function nextQuestion(roomId) {
    const room = rooms.get(roomId);
    if (!room || room.status !== "explanation")
        return null;
    if (room.score <= -100 || room.score >= 100) {
        room.status = "finished";
        room.winner = room.score >= 100 ? "A" : "B";
        return room;
    }
    room.currentQuestionIndex += 1;
    if (room.currentQuestionIndex >= room.questions.length) {
        room.status = "finished";
        room.winner = room.score >= 0 ? "A" : "B";
        return room;
    }
    room.status = "question";
    room.questionStartTime = Date.now();
    room.answers = new Map();
    return room;
}
export function simulateBotAnswers(roomId, onAnswer) {
    const room = rooms.get(roomId);
    if (!room || room.status !== "question")
        return;
    const q = room.questions[room.currentQuestionIndex];
    if (!q)
        return;
    const bots = [...room.teamA, ...room.teamB].filter((p) => p.isBot && !room.answers.has(p.id));
    bots.forEach((bot) => {
        const delay = 1000 + Math.random() * 3000;
        setTimeout(() => {
            const correct = Math.random() < 0.6;
            const optionIndex = correct ? q.correctAnswer : Math.floor(Math.random() * q.options.length);
            if (!room.answers.has(bot.id)) {
                room.answers.set(bot.id, optionIndex);
                if (correct) {
                    bot.score += 10;
                    room.score += bot.team === "A" ? 10 : -10;
                }
                onAnswer(bot.id, optionIndex);
            }
        }, delay);
    });
}
export function leaveRoom(playerId) {
    playerToRoom.delete(playerId);
}
