// SkillGapEngine: Analyzes current student skills against target role benchmarks

const ProfileAnalyzer = require('./ProfileAnalyzer');

class SkillGapEngine {
  static analyzeSkillGap(student, studentSkills = []) {
    const role = student.target_career_role || 'Software Developer';
    const requirements = ProfileAnalyzer.getRoleRequirements(role);

    const skillMap = new Map();
    studentSkills.forEach(s => {
      skillMap.set(s.name ? s.name.toLowerCase() : s.skill_name.toLowerCase(), s.proficiency_level || 0);
    });

    const gapDetails = [];
    let totalBenchmark = 0;
    let totalAchieved = 0;
    let weakCount = 0;
    let missingCount = 0;

    requirements.forEach(req => {
      const currentLevel = skillMap.get(req.name.toLowerCase()) || 0;
      const benchmark = req.benchmark;
      const gap = Math.max(0, benchmark - currentLevel);
      const percentageOfTarget = Math.min(100, Math.round((currentLevel / benchmark) * 100));

      totalBenchmark += benchmark;
      totalAchieved += Math.min(benchmark, currentLevel);

      let status = 'Mastered';
      let priority = 'Low';

      if (currentLevel === 0) {
        status = 'Missing';
        priority = 'Critical';
        missingCount++;
      } else if (gap > 25) {
        status = 'Critical Gap';
        priority = 'High';
        weakCount++;
      } else if (gap > 0) {
        status = 'Needs Practice';
        priority = 'Medium';
      }

      gapDetails.push({
        skillName: req.name,
        category: req.category,
        currentLevel,
        targetBenchmark: benchmark,
        gap,
        percentageOfTarget,
        status,
        priority,
        recommendedAction: getRecommendedAction(req.name, status)
      });
    });

    // Sort by priority/gap descending
    gapDetails.sort((a, b) => b.gap - a.gap);

    const overallAlignmentScore = totalBenchmark > 0
      ? Math.round((totalAchieved / totalBenchmark) * 100)
      : 0;

    return {
      targetRole: role,
      overallAlignmentScore,
      totalSkillsRequired: requirements.length,
      weakSkillsCount: weakCount,
      missingSkillsCount: missingCount,
      skills: gapDetails
    };
  }
}

function getRecommendedAction(skillName, status) {
  if (status === 'Missing') {
    return `Enroll in introductory ${skillName} course and complete fundamentals.`;
  }
  if (status === 'Critical Gap') {
    return `Solve 5+ practical exercises in ${skillName} and take the skill assessment.`;
  }
  if (status === 'Needs Practice') {
    return `Review advanced interview topics and edge-cases for ${skillName}.`;
  }
  return `Maintain proficiency with weekly refresher quizzes.`;
}

module.exports = SkillGapEngine;
