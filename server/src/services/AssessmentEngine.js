// AssessmentEngine: Evaluates quizzes and assessments, calculates score, and identifies weak topics

class AssessmentEngine {
  static evaluateSubmission(questions = [], studentAnswers = {}) {
    let correctCount = 0;
    const weakTopics = new Set();
    const topicPerformance = {};

    const questionResults = questions.map(q => {
      const selected = (studentAnswers[q.id] || '').trim().toUpperCase();
      const correct = (q.correct_option || '').trim().toUpperCase();
      const isCorrect = selected === correct;

      const topic = q.category || 'General';
      if (!topicPerformance[topic]) {
        topicPerformance[topic] = { total: 0, correct: 0 };
      }
      topicPerformance[topic].total++;

      if (isCorrect) {
        correctCount++;
        topicPerformance[topic].correct++;
      } else {
        weakTopics.add(topic);
      }

      return {
        questionId: q.id,
        questionText: q.question_text,
        selectedOption: selected,
        correctOption: correct,
        isCorrect,
        explanation: q.explanation
      };
    });

    const total = questions.length || 1;
    const percentage = Math.round((correctCount / total) * 100);
    const passed = percentage >= 60;

    return {
      score: correctCount,
      totalMarks: total,
      percentage,
      passed,
      weakTopics: Array.from(weakTopics),
      topicBreakdown: topicPerformance,
      questionResults
    };
  }
}

module.exports = AssessmentEngine;
