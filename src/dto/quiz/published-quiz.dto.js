import quizResponseDTO from "./quiz-response.dto.js";
import { calculateDurationMinutes } from "../../utils/helper/attempt-metrics.js";

// Student-facing quiz summary. It never includes the questions themselves:
// students only see them once their own timed attempt has started.
// Duration follows the business rule (questions x 4 minutes), not the
// free-form duration stored on the quiz.
const publishedQuizDTO = (quiz) => {
    const totalQuestions = Number(quiz.get("totalQuestions") ?? 0);

    return {
        ...quizResponseDTO(quiz),
        totalQuestions,
        durationMinutes: calculateDurationMinutes(totalQuestions),
    };
};

export default publishedQuizDTO;
