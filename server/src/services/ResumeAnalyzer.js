// ResumeAnalyzer: Evaluates resume content, extracts skills, calculates ATS compatibility score & suggests enhancements

const ProfileAnalyzer = require('./ProfileAnalyzer');

const TECH_SKILLS_KEYWORDS = [
  'python', 'java', 'javascript', 'typescript', 'c++', 'c', 'sql', 'html', 'css',
  'react', 'node.js', 'nodejs', 'express', 'mongodb', 'postgresql', 'mysql', 'sqlite',
  'git', 'github', 'docker', 'kubernetes', 'aws', 'gcp', 'azure', 'linux', 'rest api',
  'data structures', 'algorithms', 'machine learning', 'deep learning', 'pandas', 'numpy',
  'scikit-learn', 'tensorflow', 'pytorch', 'system design', 'agile', 'oop', 'ci/cd',
  'spring boot', 'django', 'flask', 'graphql', 'redis', 'devops', 'postman'
];

const ACTION_VERBS = [
  'developed', 'designed', 'built', 'implemented', 'optimized', 'reduced',
  'increased', 'architected', 'spearheaded', 'orchestrated', 'automated', 'integrated'
];

class ResumeAnalyzer {
  static analyze(resumeText, targetRole = 'Software Developer') {
    if (!resumeText || resumeText.trim().length === 0) {
      return {
        atsScore: 0,
        parsedSkills: [],
        missingSkills: [],
        strengths: [],
        suggestions: ['Please paste or upload your resume text to begin analysis.']
      };
    }

    const textLower = resumeText.toLowerCase();

    // 1. Extract matched technical skills
    const parsedSkills = TECH_SKILLS_KEYWORDS.filter(skill => {
      const regex = new RegExp(`\\b${escapeRegExp(skill)}\\b`, 'i');
      return regex.test(textLower);
    });

    // 2. Identify missing skills based on target role
    const requiredSkills = ProfileAnalyzer.getRoleRequirements(targetRole);
    const missingSkills = [];
    requiredSkills.forEach(req => {
      const isFound = parsedSkills.some(s => s.toLowerCase().includes(req.name.toLowerCase()) || req.name.toLowerCase().includes(s));
      if (!isFound) {
        missingSkills.push(req.name);
      }
    });

    // 3. Check for metrics & action verbs
    const hasMetrics = /\b\d+(%|\+|k|x)?\b/i.test(resumeText);
    const actionVerbsFound = ACTION_VERBS.filter(v => textLower.includes(v));
    const wordCount = resumeText.trim().split(/\s+/).length;

    // 4. Calculate ATS Score
    let atsScore = 40; // baseline

    // Skill coverage points (up to 30)
    const matchRatio = requiredSkills.length > 0
      ? (requiredSkills.length - missingSkills.length) / requiredSkills.length
      : 0.5;
    atsScore += Math.round(matchRatio * 30);

    // Action verbs points (up to 15)
    if (actionVerbsFound.length >= 4) atsScore += 15;
    else atsScore += actionVerbsFound.length * 3;

    // Measurable metrics points (up to 10)
    if (hasMetrics) atsScore += 10;

    // Length check (up to 5)
    if (wordCount >= 150 && wordCount <= 700) atsScore += 5;

    atsScore = Math.min(98, Math.max(25, atsScore));

    // Strengths
    const strengths = [];
    if (parsedSkills.length >= 5) {
      strengths.push(`Identified ${parsedSkills.length} strong technical skill keywords relevant to engineering.`);
    }
    if (hasMetrics) {
      strengths.push('Includes quantifiable achievements and numerical impact metrics.');
    }
    if (actionVerbsFound.length >= 3) {
      strengths.push('Uses active, impact-oriented verbs (e.g., ' + actionVerbsFound.slice(0, 3).join(', ') + ').');
    }
    if (strengths.length === 0) {
      strengths.push('Clean and readable resume structure detected.');
    }

    // Suggestions
    const suggestions = [];
    if (missingSkills.length > 0) {
      suggestions.push(`Add projects demonstrating required ${targetRole} skills: ${missingSkills.slice(0, 3).join(', ')}.`);
    }
    if (!hasMetrics) {
      suggestions.push('Quantify your results using numbers (e.g., "improved query speed by 35%", "handled 1,000+ requests").');
    }
    if (actionVerbsFound.length < 3) {
      suggestions.push('Begin bullet points with strong action verbs: "Architected", "Automated", "Engineered".');
    }
    if (!textLower.includes('github') && !textLower.includes('linkedin')) {
      suggestions.push('Add active links to your GitHub profile and LinkedIn handle for recruiter verification.');
    }

    return {
      atsScore,
      parsedSkills,
      missingSkills,
      strengths,
      suggestions,
      wordCount,
      skillsCount: parsedSkills.length,
      targetRoleMatchPercentage: Math.round(matchRatio * 100)
    };
  }
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = ResumeAnalyzer;
