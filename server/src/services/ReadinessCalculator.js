// ReadinessCalculator: Dynamically computes 6-pillar Career Readiness Score (0-100%)

class ReadinessCalculator {
  static calculate({
    technicalScore = 0,
    codingSolvedCount = 0,
    codingTargetCount = 10,
    aptitudeScore = 0,
    courseCompletionPercentage = 0,
    resumeScore = 0,
    interviewScore = 0
  }) {
    // 1. Technical Assessment Component (Weight: 25%)
    const clampedTech = Math.min(100, Math.max(0, technicalScore));
    const techWeighted = clampedTech * 0.25;

    // 2. Coding Practice Component (Weight: 20%)
    const codingRatio = Math.min(1.0, codingSolvedCount / Math.max(1, codingTargetCount));
    const codingWeighted = (codingRatio * 100) * 0.20;

    // 3. Aptitude Component (Weight: 15%)
    const clampedAptitude = Math.min(100, Math.max(0, aptitudeScore));
    const aptitudeWeighted = clampedAptitude * 0.15;

    // 4. Course Completion Component (Weight: 15%)
    const clampedCourse = Math.min(100, Math.max(0, courseCompletionPercentage));
    const courseWeighted = clampedCourse * 0.15;

    // 5. Resume Score Component (Weight: 15%)
    const clampedResume = Math.min(100, Math.max(0, resumeScore));
    const resumeWeighted = clampedResume * 0.15;

    // 6. Mock Interview Component (Weight: 10%)
    const clampedInterview = Math.min(100, Math.max(0, interviewScore));
    const interviewWeighted = clampedInterview * 0.10;

    const overallScore = Math.round(
      techWeighted +
      codingWeighted +
      aptitudeWeighted +
      courseWeighted +
      resumeWeighted +
      interviewWeighted
    );

    let tier = 'Novice';
    let readinessBand = 'Early Preparation';
    let nextMilestone = 'Complete 1st Assessment & Enroll in Fundamentals';

    if (overallScore >= 85) {
      tier = 'Elite Ready';
      readinessBand = 'High Placement Probability (Top Product Companies)';
      nextMilestone = 'Apply to Tier-1 Product Companies & Attend Mock Interviews';
    } else if (overallScore >= 70) {
      tier = 'Placement Ready';
      readinessBand = 'Ready for Campus & Off-Campus Drives';
      nextMilestone = 'Target Company Coding Tests & Optimize Resume';
    } else if (overallScore >= 50) {
      tier = 'Developing';
      readinessBand = 'Moderate Readiness - Core Skills Emerging';
      nextMilestone = 'Close Skill Gaps & Complete Capstone Project';
    } else if (overallScore >= 30) {
      tier = 'Foundation Built';
      readinessBand = 'Baseline Established - Accelerate Practice';
      nextMilestone = 'Solve Daily Coding Problems & Aptitude Tests';
    }

    return {
      overallScore,
      tier,
      readinessBand,
      nextMilestone,
      pillars: {
        technicalAssessment: {
          score: Math.round(clampedTech),
          weightPercentage: 25,
          contribution: Math.round(techWeighted)
        },
        codingPractice: {
          score: Math.round(codingRatio * 100),
          weightPercentage: 20,
          contribution: Math.round(codingWeighted),
          problemsSolved: codingSolvedCount,
          targetCount: codingTargetCount
        },
        aptitude: {
          score: Math.round(clampedAptitude),
          weightPercentage: 15,
          contribution: Math.round(aptitudeWeighted)
        },
        courseProgress: {
          score: Math.round(clampedCourse),
          weightPercentage: 15,
          contribution: Math.round(courseWeighted)
        },
        resumeQuality: {
          score: Math.round(clampedResume),
          weightPercentage: 15,
          contribution: Math.round(resumeWeighted)
        },
        mockInterview: {
          score: Math.round(clampedInterview),
          weightPercentage: 10,
          contribution: Math.round(interviewWeighted)
        }
      }
    };
  }
}

module.exports = ReadinessCalculator;
