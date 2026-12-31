// RecommendationEngine: Generates AI-driven recommendations for courses, practice problems, and placement milestones

class RecommendationEngine {
  static generateRecommendations({ student, weakSkills = [], courses = [], codingProblems = [] }) {
    const year = parseInt(student.current_year) || 1;
    const role = student.target_career_role || 'Software Developer';
    const lang = student.programming_language || 'Python';

    const recommendations = [];

    // 1. Weak Skill Gap Alerts
    if (weakSkills.length > 0) {
      const primary = weakSkills[0];
      recommendations.push({
        id: 'rec_weak_skill',
        type: 'skill_gap',
        priority: 'high',
        icon: 'AlertTriangle',
        title: `Skill Gap Detected: ${primary.skillName}`,
        description: `Your ${primary.skillName} proficiency is ${primary.currentLevel}% (Benchmark: ${primary.targetBenchmark}%). Closing this gap will increase your readiness score by +6%.`,
        actionText: `Practice ${primary.skillName}`,
        actionUrl: `/practice/coding`
      });
    }

    // 2. Year-Specific Recommendation
    if (year === 1) {
      recommendations.push({
        id: 'rec_year_1',
        type: 'foundation',
        priority: 'medium',
        icon: 'Code2',
        title: `Build Consistent ${lang} Coding Habits`,
        description: `Establish a daily 30-minute problem-solving routine in ${lang} to master core logic before 2nd year.`,
        actionText: 'Start Beginner Problem Set',
        actionUrl: '/practice/coding'
      });
    } else if (year === 2) {
      recommendations.push({
        id: 'rec_year_2',
        type: 'aptitude_tech',
        priority: 'high',
        icon: 'Target',
        title: 'Calibrate Aptitude & Data Structures',
        description: 'Product companies use aptitude and basic DSA as first-round rejection filters. Target 80%+ accuracy.',
        actionText: 'Take Quantitative Aptitude Quiz',
        actionUrl: '/practice/aptitude'
      });
    } else if (year === 3) {
      recommendations.push({
        id: 'rec_year_3',
        type: 'placement_prep',
        priority: 'high',
        icon: 'FileText',
        title: 'Audit Resume for ATS Compatibility',
        description: 'Scan your resume against technical keywords required for top campus recruiters.',
        actionText: 'Analyze Resume',
        actionUrl: '/placement/resume'
      });
    } else {
      recommendations.push({
        id: 'rec_year_4',
        type: 'placement_drive',
        priority: 'critical',
        icon: 'Briefcase',
        title: 'Active Placement Drives Live',
        description: `5 new companies have opened applications for ${role} with deadlines approaching this week.`,
        actionText: 'View Eligible Jobs',
        actionUrl: '/placement/jobs'
      });
    }

    // 3. Recommended Courses Filtered by Year & Relevance
    const recommendedCourses = courses
      .filter(c => c.target_year === year || c.target_year === year - 1)
      .slice(0, 3)
      .map(c => ({
        id: c.id,
        title: c.title,
        category: c.category,
        estimated_hours: c.estimated_hours,
        level: c.level,
        matchReason: `Matches ${year} Year curriculum for ${role}`
      }));

    // 4. Recommended Problems
    const targetDifficulty = year === 1 ? 'Easy' : (year <= 3 ? 'Medium' : 'Hard');
    const recommendedProblems = codingProblems
      .filter(p => p.difficulty === targetDifficulty || p.difficulty === 'Easy')
      .slice(0, 3)
      .map(p => ({
        id: p.id,
        title: p.title,
        difficulty: p.difficulty,
        category: p.category,
        points: p.points,
        matchReason: `Recommended for ${role} practice`
      }));

    return {
      actionableCards: recommendations,
      courses: recommendedCourses,
      problems: recommendedProblems
    };
  }
}

module.exports = RecommendationEngine;
