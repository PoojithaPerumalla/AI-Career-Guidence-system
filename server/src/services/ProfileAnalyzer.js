// ProfileAnalyzer: Evaluates student's profile, year, department, target role, and existing skills

const ROLE_SKILL_REQUIREMENTS = {
  'Software Developer': [
    { name: 'Data Structures', benchmark: 85, category: 'core_cs' },
    { name: 'Algorithms', benchmark: 80, category: 'core_cs' },
    { name: 'OOP', benchmark: 85, category: 'programming' },
    { name: 'DBMS & SQL', benchmark: 75, category: 'core_cs' },
    { name: 'Operating Systems', benchmark: 70, category: 'core_cs' },
    { name: 'Computer Networks', benchmark: 70, category: 'core_cs' },
    { name: 'Git & GitHub', benchmark: 80, category: 'tools' },
    { name: 'Aptitude & Problem Solving', benchmark: 75, category: 'aptitude' }
  ],
  'Full Stack Developer': [
    { name: 'JavaScript', benchmark: 85, category: 'programming' },
    { name: 'React.js', benchmark: 80, category: 'web' },
    { name: 'Node.js & Express', benchmark: 80, category: 'web' },
    { name: 'DBMS & SQL', benchmark: 75, category: 'core_cs' },
    { name: 'REST APIs & System Design', benchmark: 75, category: 'web' },
    { name: 'Git & GitHub', benchmark: 85, category: 'tools' },
    { name: 'Data Structures', benchmark: 75, category: 'core_cs' },
    { name: 'Aptitude & Problem Solving', benchmark: 70, category: 'aptitude' }
  ],
  'Data Analyst': [
    { name: 'Python', benchmark: 85, category: 'programming' },
    { name: 'SQL & Database Queries', benchmark: 90, category: 'data' },
    { name: 'Data Visualization & PowerBI', benchmark: 80, category: 'data' },
    { name: 'Applied Statistics', benchmark: 75, category: 'data' },
    { name: 'Pandas & Data Wrangling', benchmark: 80, category: 'data' },
    { name: 'Quantitative Aptitude', benchmark: 85, category: 'aptitude' },
    { name: 'Business Communication', benchmark: 75, category: 'soft' }
  ],
  'AI/ML Engineer': [
    { name: 'Python', benchmark: 90, category: 'programming' },
    { name: 'Linear Algebra & Calculus', benchmark: 80, category: 'data' },
    { name: 'Machine Learning Algorithms', benchmark: 85, category: 'data' },
    { name: 'Deep Learning & Neural Networks', benchmark: 75, category: 'data' },
    { name: 'Data Structures & Algorithms', benchmark: 80, category: 'core_cs' },
    { name: 'Model Deployment & APIs', benchmark: 70, category: 'cloud' },
    { name: 'Aptitude & Problem Solving', benchmark: 75, category: 'aptitude' }
  ],
  'Cloud/DevOps Engineer': [
    { name: 'Linux System Administration', benchmark: 85, category: 'core_cs' },
    { name: 'Computer Networks', benchmark: 80, category: 'core_cs' },
    { name: 'Docker & Containerization', benchmark: 80, category: 'cloud' },
    { name: 'Kubernetes & CI/CD Pipelines', benchmark: 75, category: 'cloud' },
    { name: 'Cloud Providers (AWS/GCP)', benchmark: 80, category: 'cloud' },
    { name: 'Scripting (Bash/Python)', benchmark: 75, category: 'programming' },
    { name: 'Git & Infrastructure as Code', benchmark: 75, category: 'tools' }
  ],
  'Cybersecurity Analyst': [
    { name: 'Computer Networks & Protocols', benchmark: 85, category: 'core_cs' },
    { name: 'Operating Systems & Security', benchmark: 80, category: 'core_cs' },
    { name: 'Vulnerability Assessment', benchmark: 80, category: 'security' },
    { name: 'Cryptography Basics', benchmark: 75, category: 'security' },
    { name: 'Linux Administration', benchmark: 80, category: 'core_cs' },
    { name: 'Python Scripting', benchmark: 70, category: 'programming' }
  ]
};

const YEAR_STAGE_DETAILS = {
  1: {
    stageName: 'Programming Foundation',
    tagline: 'Master fundamental coding concepts, syntax, problem-solving, and version control.',
    keyPriorities: ['Programming Basics', 'Data Types & Loops', 'Functions & Arrays', 'OOP Fundamentals', 'Git & GitHub']
  },
  2: {
    stageName: 'Aptitude + Technical Skills',
    tagline: 'Master core computer science subjects, SQL, Data Structures, and Aptitude tests.',
    keyPriorities: ['DSA Foundations', 'DBMS & SQL Queries', 'Operating Systems', 'Computer Networks', 'Quantitative Aptitude']
  },
  3: {
    stageName: 'Placement Training',
    tagline: 'Intensive coding challenge practice, advanced DSA, mock interviews, and portfolio projects.',
    keyPriorities: ['Advanced DSA', 'System Design & Projects', 'Technical Interview Prep', 'HR Interview Prep', 'Aptitude Mastery']
  },
  4: {
    stageName: 'Job Preparation & Placements',
    tagline: 'Company-specific test practice, resume tailoring, mock technical interviews, and active job applications.',
    keyPriorities: ['Company Coding Tests', 'Resume ATS Optimization', 'Live Mock Interviews', 'Job Applications & Tracking', 'Salary Negotiation']
  }
};

class ProfileAnalyzer {
  static analyzeProfile(studentData) {
    const year = parseInt(studentData.current_year) || 1;
    const stageInfo = YEAR_STAGE_DETAILS[year] || YEAR_STAGE_DETAILS[1];
    const targetRole = studentData.target_career_role || 'Software Developer';
    const roleRequirements = ROLE_SKILL_REQUIREMENTS[targetRole] || ROLE_SKILL_REQUIREMENTS['Software Developer'];

    // Parse existing skills text (comma-separated or JSON)
    const existingSkillsList = studentData.existing_skills_text
      ? studentData.existing_skills_text.split(/[,;\n]+/).map(s => s.trim().toLowerCase()).filter(Boolean)
      : [];

    // Analyze skills vs requirements
    const matchedSkills = [];
    const missingSkills = [];

    roleRequirements.forEach(req => {
      const isMatch = existingSkillsList.some(s =>
        req.name.toLowerCase().includes(s) || s.includes(req.name.toLowerCase())
      );
      if (isMatch) {
        matchedSkills.push({
          ...req,
          estimatedProficiency: 45 // Baseline initial credit
        });
      } else {
        missingSkills.push({
          ...req,
          estimatedProficiency: 10
        });
      }
    });

    return {
      academicStage: {
        year,
        semester: parseInt(studentData.current_semester) || 1,
        ...stageInfo
      },
      targetRole,
      roleRequirements,
      matchedSkills,
      missingSkills,
      recommendedProgrammingLanguage: studentData.programming_language || 'Python',
      profileCompletionPercentage: 85
    };
  }

  static getRoleRequirements(roleName) {
    return ROLE_SKILL_REQUIREMENTS[roleName] || ROLE_SKILL_REQUIREMENTS['Software Developer'];
  }

  static getYearStageDetails(year) {
    return YEAR_STAGE_DETAILS[year] || YEAR_STAGE_DETAILS[1];
  }
}

module.exports = ProfileAnalyzer;
