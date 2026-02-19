import mongoose from "mongoose";
const questionSchema = new mongoose.Schema({
    class: { type: Number, required: true },
    subject: { type: String, required: true },
    chapter: { type: String, required: true },
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctAnswer: { type: Number, required: true },
    explanation: { type: String, required: true },
});
export const Question = mongoose.model("Question", questionSchema);
