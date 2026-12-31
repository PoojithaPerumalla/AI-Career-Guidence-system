// InterviewEvaluator: AI evaluation engine for student mock interview answers

class InterviewEvaluator {
  static evaluateResponse({ roleCategory = 'Technical', questionText, studentAnswer = '' }) {
    const answer = studentAnswer.trim();
    const wordCount = answer.split(/\s+/).filter(Boolean).length;

    let technicalScore = 65;
    let communicationScore = 60;
    let problemSolvingScore = 65;

    // Length & depth criteria
    if (wordCount > 75) {
      technicalScore += 15;
      communicationScore += 15;
      problemSolvingScore += 10;
    } else if (wordCount > 35) {
      technicalScore += 8;
      communicationScore += 10;
      problemSolvingScore += 5;
    } else if (wordCount < 15) {
      technicalScore -= 20;
      communicationScore -= 20;
      problemSolvingScore -= 20;
    }

    // Keyword & domain markers
    const techKeywords = ['time complexity', 'space complexity', 'index', 'algorithm', 'cache', 'thread', 'latency', 'optimize', 'scalab', 'database', 'o(n)', 'memory', 'framework', 'design', 'architecture', 'api'];
    const matches = techKeywords.filter(k => answer.toLowerCase().includes(k));
    technicalScore += Math.min(15, matches.length * 4);

    // Structure markers (e.g., first, second, because, for example, specifically)
    const structureWords = ['first', 'second', 'because', 'for example', 'such as', 'furthermore', 'finally', 'specifically', 'in addition'];
    const structureMatches = structureWords.filter(w => answer.toLowerCase().includes(w));
    if (structureMatches.length >= 2) {
      communicationScore += 15;
      problemSolvingScore += 10;
    }

    technicalScore = Math.min(95, Math.max(30, technicalScore));
    communicationScore = Math.min(95, Math.max(30, communicationScore));
    problemSolvingScore = Math.min(95, Math.max(30, problemSolvingScore));

    const overallScore = Math.round(
      technicalScore * 0.45 +
      communicationScore * 0.30 +
      problemSolvingScore * 0.25
    );

    const strengths = [];
    if (matches.length >= 2) {
      strengths.push('Good technical vocabulary and foundational concept referencing.');
    }
    if (structureMatches.length >= 1) {
      strengths.push('Logical progression and clear sentence construction.');
    }
    if (wordCount >= 40) {
      strengths.push('Provided adequate depth and detailed rationale.');
    } else {
      strengths.push('Direct and concise answer addressing the core question.');
    }

    const improvementAreas = [];
    if (matches.length < 2) {
      improvementAreas.push('Incorporate specific technical terms (e.g., complexity analysis, internal mechanisms).');
    }
    if (structureMatches.length < 2) {
      improvementAreas.push('Explain answers more clearly by citing a concrete real-world example.');
    }
    if (wordCount < 50) {
      improvementAreas.push('Elaborate on edge cases, failure recovery, or alternative approaches.');
    }

    const feedbackText = overallScore >= 75
      ? 'Strong interview response! You articulated the primary concept clearly with solid reasoning. To reach the top 5% of candidates, preemptively mention time/space trade-offs and real-world system constraints.'
      : 'Solid baseline effort. Focus on grounding your answer with concrete technical examples and step-by-step reasoning.';

    return {
      overallScore,
      technicalScore,
      communicationScore,
      problemSolvingScore,
      strengths,
      improvementAreas,
      feedbackText
    };
  }
}

module.exports = InterviewEvaluator;
