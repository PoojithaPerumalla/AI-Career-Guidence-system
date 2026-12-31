// MarksMemoEngine: Manages semester grade cards, SGPA/CGPA calculations, and placement academic eligibility

const db = require('../db');

const GRADE_POINTS = {
  'O': 10,   // Outstanding (90-100)
  'A+': 9,   // Excellent (80-89)
  'A': 8,    // Very Good (70-79)
  'B+': 7,   // Good (60-69)
  'B': 6,    // Above Average (55-59)
  'C': 5,    // Average (50-54)
  'P': 4,    // Pass (40-49)
  'F': 0     // Fail / Backlog (<40)
};

class MarksMemoEngine {
  static calculateGrade(totalMarks) {
    if (totalMarks >= 90) return { grade: 'O', point: 10, status: 'PASS' };
    if (totalMarks >= 80) return { grade: 'A+', point: 9, status: 'PASS' };
    if (totalMarks >= 70) return { grade: 'A', point: 8, status: 'PASS' };
    if (totalMarks >= 60) return { grade: 'B+', point: 7, status: 'PASS' };
    if (totalMarks >= 55) return { grade: 'B', point: 6, status: 'PASS' };
    if (totalMarks >= 50) return { grade: 'C', point: 5, status: 'PASS' };
    if (totalMarks >= 40) return { grade: 'P', point: 4, status: 'PASS' };
    return { grade: 'F', point: 0, status: 'FAIL' };
  }

  static getStudentAcademicSummary(studentId) {
    const student = db.get('SELECT * FROM students WHERE id = ?', [studentId]);
    if (!student) return null;

    const semesters = db.all(
      `SELECT * FROM semester_results WHERE student_id = ? ORDER BY semester_number ASC`,
      [studentId]
    );

    let totalPoints = 0;
    let totalCredits = 0;
    let totalRegisteredCredits = 0;
    let activeBacklogs = 0;

    const semesterCards = semesters.map(sem => {
      const marks = db.all(
        `SELECT * FROM student_marks WHERE semester_result_id = ? ORDER BY id ASC`,
        [sem.id]
      );

      let semPoints = 0;
      let semCredits = 0;
      let semFailed = 0;

      marks.forEach(m => {
        semPoints += (m.grade_point * m.credits);
        if (m.status === 'PASS') {
          semCredits += m.credits;
        } else {
          semFailed++;
          activeBacklogs++;
        }
      });

      totalPoints += semPoints;
      totalCredits += semCredits;
      totalRegisteredCredits += sem.total_credits_registered;

      const semSgpa = sem.total_credits_registered > 0
        ? parseFloat((semPoints / sem.total_credits_registered).toFixed(2))
        : sem.sgpa;

      return {
        ...sem,
        sgpa: semSgpa,
        total_credits_earned: semCredits,
        result_status: semFailed > 0 ? 'PROMOTED WITH BACKLOG' : 'PASSED',
        subjectsCount: marks.length,
        failedCount: semFailed,
        subjects: marks
      };
    });

    const cgpa = totalRegisteredCredits > 0
      ? parseFloat((totalPoints / totalRegisteredCredits).toFixed(2))
      : (student.cgpa || 7.8);

    let classification = 'First Class with Distinction';
    if (activeBacklogs > 0) classification = 'Promoted with Active Backlogs';
    else if (cgpa >= 8.5) classification = 'First Class with Distinction (Tier-1 Eligible)';
    else if (cgpa >= 7.5) classification = 'First Class (High Placement Probability)';
    else if (cgpa >= 6.5) classification = 'First Class (Campus Eligible)';
    else if (cgpa >= 5.5) classification = 'Second Class';
    else classification = 'Pass Class';

    // Update students table
    db.run(
      'UPDATE students SET cgpa = ?, active_backlogs = ? WHERE id = ?',
      [cgpa, activeBacklogs, studentId]
    );

    return {
      studentId: student.id,
      fullName: student.full_name,
      studentIdNumber: student.student_id_number,
      currentYear: student.current_year,
      currentSemester: student.current_semester,
      cgpa,
      activeBacklogs,
      classification,
      totalSemestersCompleted: semesters.length,
      totalCreditsEarned: totalCredits,
      totalCreditsRegistered: totalRegisteredCredits,
      isPlacementEligible: activeBacklogs === 0 && cgpa >= 6.5,
      semesters: semesterCards
    };
  }

  static getSemesterMarksMemo(studentId, semesterNumber) {
    const student = db.get(
      `SELECT s.*, d.code as department_code, d.name as department_name
       FROM students s
       JOIN departments d ON d.id = s.department_id
       WHERE s.id = ?`,
      [studentId]
    );
    if (!student) return null;

    const semester = db.get(
      `SELECT * FROM semester_results WHERE student_id = ? AND semester_number = ?`,
      [studentId, semesterNumber]
    );
    if (!semester) return null;

    const marks = db.all(
      `SELECT * FROM student_marks WHERE semester_result_id = ? ORDER BY id ASC`,
      [semester.id]
    );

    // Compute summary
    let totalMarksSecured = 0;
    let maxMarks = 0;
    let earnedCredits = 0;
    let failedSubjects = 0;

    let semPoints = 0;
    marks.forEach(m => {
      totalMarksSecured += m.total_marks;
      maxMarks += 100;
      semPoints += (m.grade_point * m.credits);
      if (m.status === 'PASS') earnedCredits += m.credits;
      else failedSubjects++;
    });

    const percentage = maxMarks > 0 ? ((totalMarksSecured / maxMarks) * 100).toFixed(1) : 0;
    const computedSgpa = semester.total_credits_registered > 0
      ? parseFloat((semPoints / semester.total_credits_registered).toFixed(2))
      : semester.sgpa;

    return {
      institution: {
        name: 'CAMPUS2CAREER INSTITUTE OF TECHNOLOGY & SCIENCE',
        accreditation: 'Affiliated to State Technological University • Autonomous • NAAC A++',
        title: 'GRADE CARD / MARKS MEMORANDUM'
      },
      student: {
        fullName: student.full_name,
        rollNumber: student.student_id_number,
        departmentCode: student.department_code,
        departmentName: student.department_name,
        academicYear: semester.academic_year,
        examSession: semester.exam_session,
        semesterNumber: semester.semester_number
      },
      results: {
        sgpa: computedSgpa,
        cgpa: student.cgpa,
        totalMarksSecured,
        maxMarks,
        percentage: `${percentage}%`,
        creditsRegistered: semester.total_credits_registered,
        creditsEarned: earnedCredits,
        resultStatus: failedSubjects > 0 ? 'FAILED (Backlog Pending)' : 'PASSED',
        failedSubjects,
        remarks: semester.remarks || (failedSubjects === 0 ? 'Passed in First Attempt' : `${failedSubjects} Backlog(s) to be cleared`)
      },
      subjects: marks
    };
  }

  // Helper to generate seed curriculum for a student
  static generateDefaultSemesterData(studentId, completedSemesters = 2) {
    const student = db.get(
      `SELECT s.*, d.code as dept_code FROM students s JOIN departments d ON d.id = s.department_id WHERE s.id = ?`,
      [studentId]
    );
    if (!student) return;

    const CURRICULUM = {
      1: [
        { code: 'MA101', name: 'Engineering Mathematics - I (Calculus & Linear Algebra)', type: 'Theory', credits: 4, int: 28, ext: 62 },
        { code: 'PH102', name: 'Engineering Physics (Semiconductors & Optics)', type: 'Theory', credits: 4, int: 26, ext: 58 },
        { code: 'CS103', name: 'Programming for Problem Solving (Python & C)', type: 'Theory', credits: 3, int: 29, ext: 66 },
        { code: 'EE104', name: 'Basic Electrical & Electronics Engineering', type: 'Theory', credits: 3, int: 25, ext: 55 },
        { code: 'PH105', name: 'Engineering Physics Laboratory', type: 'Practical Lab', credits: 1.5, int: 28, ext: 68 },
        { code: 'CS106', name: 'Python Programming Sandbox Workshop', type: 'Practical Lab', credits: 1.5, int: 29, ext: 70 }
      ],
      2: [
        { code: 'MA201', name: 'Engineering Mathematics - II (Differential Equations)', type: 'Theory', credits: 4, int: 27, ext: 60 },
        { code: 'CH202', name: 'Engineering Chemistry & Material Science', type: 'Theory', credits: 4, int: 25, ext: 57 },
        { code: 'CS203', name: 'Data Structures & Algorithms', type: 'Theory', credits: 4, int: 29, ext: 67 },
        { code: 'CS204', name: 'Object-Oriented Programming (Java / C++)', type: 'Theory', credits: 3, int: 28, ext: 64 },
        { code: 'CS205', name: 'Data Structures Laboratory', type: 'Practical Lab', credits: 1.5, int: 29, ext: 69 },
        { code: 'IT206', name: 'IT Workshop & Git Version Control Lab', type: 'Practical Lab', credits: 1.5, int: 28, ext: 68 }
      ],
      3: [
        { code: 'CS301', name: 'Discrete Mathematics & Graph Theory', type: 'Theory', credits: 4, int: 26, ext: 59 },
        { code: 'CS302', name: 'Database Management Systems & SQL', type: 'Theory', credits: 4, int: 29, ext: 66 },
        { code: 'CS303', name: 'Computer Organization & Architecture', type: 'Theory', credits: 3, int: 27, ext: 58 },
        { code: 'CS304', name: 'Operating Systems & Concurrency', type: 'Theory', credits: 4, int: 28, ext: 63 },
        { code: 'CS305', name: 'Database Systems & SQL Lab', type: 'Practical Lab', credits: 1.5, int: 29, ext: 68 },
        { code: 'CS306', name: 'Operating Systems & Linux Shell Lab', type: 'Practical Lab', credits: 1.5, int: 28, ext: 67 }
      ],
      4: [
        { code: 'MA401', name: 'Probability, Statistics & Stochastic Processes', type: 'Theory', credits: 4, int: 27, ext: 61 },
        { code: 'CS402', name: 'Computer Networks & Internet Protocols', type: 'Theory', credits: 4, int: 28, ext: 64 },
        { code: 'CS403', name: 'Design & Analysis of Algorithms', type: 'Theory', credits: 4, int: 29, ext: 66 },
        { code: 'CS404', name: 'Formal Languages & Automata Theory', type: 'Theory', credits: 3, int: 26, ext: 58 },
        { code: 'CS405', name: 'Algorithms & Competitive Coding Lab', type: 'Practical Lab', credits: 1.5, int: 29, ext: 69 },
        { code: 'CS406', name: 'Computer Networks Simulation Lab', type: 'Practical Lab', credits: 1.5, int: 28, ext: 66 }
      ],
      5: [
        { code: 'CS501', name: 'Full-Stack Web Engineering (React, Node, SQL)', type: 'Theory', credits: 4, int: 29, ext: 68 },
        { code: 'CS502', name: 'Compiler Design & Lexical Analysis', type: 'Theory', credits: 4, int: 27, ext: 61 },
        { code: 'CS503', name: 'Artificial Intelligence & Search Algorithms', type: 'Theory', credits: 3, int: 28, ext: 65 },
        { code: 'CS504', name: 'Software Engineering & Agile Methodologies', type: 'Theory', credits: 3, int: 28, ext: 62 },
        { code: 'CS505', name: 'Full-Stack Development Laboratory', type: 'Practical Lab', credits: 2, int: 30, ext: 70 },
        { code: 'CS506', name: 'AI & Problem Solving Lab', type: 'Practical Lab', credits: 1.5, int: 29, ext: 68 }
      ],
      6: [
        { code: 'CS601', name: 'Machine Learning & Predictive Modeling', type: 'Theory', credits: 4, int: 29, ext: 67 },
        { code: 'CS602', name: 'Distributed Systems & Cloud Computing', type: 'Theory', credits: 4, int: 28, ext: 64 },
        { code: 'CS603', name: 'Information Security & Cryptography', type: 'Theory', credits: 3, int: 27, ext: 61 },
        { code: 'CS604', name: 'Technical & Quantitative Aptitude Preparation', type: 'Theory', credits: 2, int: 28, ext: 65 },
        { code: 'CS605', name: 'Machine Learning Sandbox Laboratory', type: 'Practical Lab', credits: 2, int: 29, ext: 69 },
        { code: 'CS606', name: 'Mini-Capstone Project & Technical Seminar', type: 'Project', credits: 3, int: 30, ext: 70 }
      ],
      7: [
        { code: 'CS701', name: 'High-Level System Design & Scalability', type: 'Theory', credits: 4, int: 29, ext: 68 },
        { code: 'CS702', name: 'DevOps, Docker & Microservices Architecture', type: 'Theory', credits: 3, int: 28, ext: 66 },
        { code: 'CS703', name: 'Big Data Analytics & Data Warehousing', type: 'Theory', credits: 3, int: 27, ext: 63 },
        { code: 'CS704', name: 'Summer Placement Industrial Internship', type: 'Project', credits: 6, int: 30, ext: 70 }
      ]
    };

    const academicYears = ['2023-2024', '2024-2025', '2025-2026'];
    const sessions = ['Nov/Dec Examination', 'Apr/May Examination'];

    for (let sem = 1; sem <= completedSemesters; sem++) {
      const subList = CURRICULUM[sem];
      if (!subList) continue;

      let totalCredits = 0;
      let totalPoints = 0;

      subList.forEach(s => {
        const tot = s.int + s.ext;
        const g = this.calculateGrade(tot);
        totalCredits += s.credits;
        totalPoints += (g.point * s.credits);
      });

      const sgpa = parseFloat((totalPoints / totalCredits).toFixed(2));
      const acadYear = academicYears[Math.floor((sem - 1) / 2)] || '2024-2025';
      const session = sem % 2 === 1 ? sessions[0] : sessions[1];

      // Insert Semester Result
      db.run(
        `INSERT INTO semester_results (student_id, semester_number, academic_year, exam_session, sgpa, total_credits_registered, total_credits_earned, result_status, remarks)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'PASSED', 'Passed in First Attempt')
         ON CONFLICT(student_id, semester_number) DO UPDATE SET sgpa = excluded.sgpa`,
        [studentId, sem, acadYear, session, sgpa, totalCredits, totalCredits]
      );

      const semRec = db.get(
        'SELECT id FROM semester_results WHERE student_id = ? AND semester_number = ?',
        [studentId, sem]
      );

      // Clean up previous marks if any
      db.run('DELETE FROM student_marks WHERE semester_result_id = ?', [semRec.id]);

      // Insert Subject Marks
      subList.forEach(s => {
        const tot = s.int + s.ext;
        const g = this.calculateGrade(tot);
        db.run(
          `INSERT INTO student_marks (semester_result_id, student_id, subject_code, subject_name, subject_type, internal_marks, external_marks, total_marks, grade, grade_point, credits, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [semRec.id, studentId, s.code, s.name, s.type, s.int, s.ext, tot, g.grade, g.point, s.credits, g.status]
        );
      });
    }

    // Update cumulative summary
    return this.getStudentAcademicSummary(studentId);
  }

  static getMarksMemoByHtno(htno, semesterNumber = null) {
    const student = db.get(
      `SELECT s.*, d.code as department_code, d.name as department_name
       FROM students s
       JOIN departments d ON d.id = s.department_id
       WHERE UPPER(s.student_id_number) = UPPER(?)`,
      [htno.trim()]
    );
    if (!student) return null;

    const summary = this.getStudentAcademicSummary(student.id);
    const targetSem = semesterNumber || (summary.semesters.length > 0 ? summary.semesters[summary.semesters.length - 1].semester_number : 1);
    const memo = this.getSemesterMarksMemo(student.id, targetSem);

    return {
      summary,
      currentMemo: memo
    };
  }
}

module.exports = MarksMemoEngine;
