import mongoose from "mongoose";
import { Question } from "./models/Question.js";
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/edubattle";
const questions = [
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "An angle which is greater than 90° but less than 180° is called:",
        options: ["Acute angle", "Obtuse angle", "Right angle", "Straight angle"],
        correctAnswer: 1,
        explanation: "An obtuse angle is between 90° and 180°. Acute is < 90°, right is 90°, straight is 180°.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "Two angles that add up to 90° are called:",
        options: ["Supplementary angles", "Complementary angles", "Adjacent angles", "Vertical angles"],
        correctAnswer: 1,
        explanation: "Complementary angles sum to 90°. Supplementary angles sum to 180°.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "How many degrees are in a straight angle?",
        options: ["90°", "180°", "270°", "360°"],
        correctAnswer: 1,
        explanation: "A straight angle is exactly 180°, forming a straight line.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "When two lines intersect, the opposite angles are equal. They are called:",
        options: ["Adjacent angles", "Vertically opposite angles", "Linear pair", "Complementary angles"],
        correctAnswer: 1,
        explanation: "Vertically opposite angles are formed when two lines cross and are always equal.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "An angle of 45° is an example of:",
        options: ["Right angle", "Obtuse angle", "Acute angle", "Reflex angle"],
        correctAnswer: 2,
        explanation: "Acute angles are less than 90°. 45° is acute.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "Two angles that share a common arm and vertex are called:",
        options: ["Complementary angles", "Supplementary angles", "Adjacent angles", "Vertically opposite angles"],
        correctAnswer: 2,
        explanation: "Adjacent angles share a common vertex and one common arm.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "A reflex angle is greater than:",
        options: ["90°", "180°", "270°", "360°"],
        correctAnswer: 1,
        explanation: "A reflex angle is greater than 180° but less than 360°.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "If two lines are perpendicular, the angle between them is:",
        options: ["45°", "90°", "180°", "0°"],
        correctAnswer: 1,
        explanation: "Perpendicular lines meet at a 90° (right) angle.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "Two angles that add up to 180° are called:",
        options: ["Complementary angles", "Supplementary angles", "Adjacent angles", "Reflex angles"],
        correctAnswer: 1,
        explanation: "Supplementary angles sum to 180°, forming a straight line.",
    },
    {
        class: 6,
        subject: "Maths",
        chapter: "Lines & Angles",
        question: "How many right angles make a complete revolution?",
        options: ["2", "3", "4", "5"],
        correctAnswer: 2,
        explanation: "A complete revolution is 360°. 360° ÷ 90° = 4 right angles.",
    },
];
async function seed() {
    await mongoose.connect(MONGO_URI);
    await Question.deleteMany({ class: 6, subject: "Maths", chapter: "Lines & Angles" });
    await Question.insertMany(questions);
    console.log("Seeded 10 questions for Class 6 Maths - Lines & Angles");
    await mongoose.disconnect();
}
seed().catch((e) => {
    console.error(e);
    process.exit(1);
});
