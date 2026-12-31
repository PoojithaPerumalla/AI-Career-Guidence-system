// TaskGenerator: Generates personalized daily tasks tailored to academic year, weak skills & roadmap stage

class TaskGenerator {
  static generateDailyTasks(student, weakSkills = []) {
    const year = parseInt(student.current_year) || 1;
    const lang = student.programming_language || 'Python';
    const role = student.target_career_role || 'Software Developer';
    const primaryWeakSkill = weakSkills.length > 0 ? weakSkills[0].skillName : null;

    const tasks = [];

    // Task 1: Year-Specific Core Focus
    if (year === 1) {
      tasks.push({
        title: `Master ${lang} Control Flow & Loops`,
        description: `Implement 2 nested loop pattern exercises and practice conditional branching in ${lang}.`,
        category: 'course',
        target_url: '/learning/courses',
        xp_reward: 50
      });
      tasks.push({
        title: 'Solve 2 Beginner Array Challenges',
        description: 'Complete "Reverse an Array" and "Find Maximum Element" in the Coding Practice Arena.',
        category: 'coding',
        target_url: '/practice/coding',
        xp_reward: 60
      });
      tasks.push({
        title: 'Version Control Practice: Git Commit & Branching',
        description: 'Create a GitHub repo, practice branching, and write informative commit messages.',
        category: 'course',
        target_url: '/learning/courses',
        xp_reward: 40
      });
    } else if (year === 2) {
      tasks.push({
        title: primaryWeakSkill ? `Strengthen ${primaryWeakSkill} Fundamentals` : 'DSA: Master Linked List Operations',
        description: primaryWeakSkill
          ? `Dedicate 25 minutes to study and solve practical examples in ${primaryWeakSkill}.`
          : 'Solve reversal and cycle detection problems for Singly Linked Lists.',
        category: 'coding',
        target_url: '/practice/coding',
        xp_reward: 70
      });
      tasks.push({
        title: 'Quantitative Aptitude: Time & Work Drill',
        description: 'Solve 10 timed questions on efficiency, pipes, and cisterns in the Aptitude Arena.',
        category: 'aptitude',
        target_url: '/practice/aptitude',
        xp_reward: 50
      });
      tasks.push({
        title: 'DBMS & SQL: Complex Joins & Subqueries',
        description: 'Practice INNER, LEFT, and RIGHT joins on relational employee-department datasets.',
        category: 'course',
        target_url: '/learning/courses',
        xp_reward: 60
      });
    } else if (year === 3) {
      tasks.push({
        title: 'Solve 1 Medium Dynamic Programming Problem',
        description: 'Tackle "Coin Change" or "Longest Increasing Subsequence" with optimal memoization.',
        category: 'coding',
        target_url: '/practice/coding',
        xp_reward: 80
      });
      tasks.push({
        title: 'Placement Assessment: Full Technical Mock',
        description: 'Attempt the 30-minute CS Core & Coding Assessment to calibrate placement readiness.',
        category: 'aptitude',
        target_url: '/practice/aptitude',
        xp_reward: 100
      });
      tasks.push({
        title: `Portfolio: Add Core Feature to ${role} Project`,
        description: 'Implement API documentation, input validation, and unit tests for your project portfolio.',
        category: 'course',
        target_url: '/learning/courses',
        xp_reward: 60
      });
      tasks.push({
        title: 'ATS Resume Review & Keyword Scan',
        description: 'Scan your resume in the AI Resume Analyzer to verify match against target company requirements.',
        category: 'resume',
        target_url: '/placement/resume',
        xp_reward: 50
      });
    } else {
      // 4th Year - Placement & Job Hunt Intensive
      tasks.push({
        title: 'Company Assessment Drill: Top Product Firms',
        description: 'Solve 2 timed algorithmic interview problems simulating online tests for top tech firms.',
        category: 'coding',
        target_url: '/practice/coding',
        xp_reward: 90
      });
      tasks.push({
        title: 'AI Mock Technical & HR Interview',
        description: `Complete a 15-minute simulated interview session for ${role} role with AI evaluation.`,
        category: 'interview',
        target_url: '/placement/mock-interview',
        xp_reward: 100
      });
      tasks.push({
        title: 'Apply to 3 Matching Verified Campus Openings',
        description: 'Review new job alerts matching your profile criteria and submit tailored applications.',
        category: 'resume',
        target_url: '/placement/jobs',
        xp_reward: 70
      });
    }

    return tasks;
  }
}

module.exports = TaskGenerator;
