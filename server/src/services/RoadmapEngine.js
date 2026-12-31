// RoadmapEngine: Generates dynamic 4-year progressive roadmaps tailored to student's year and target role

class RoadmapEngine {
  static generateDefaultRoadmap(student) {
    const year = parseInt(student.current_year) || 1;
    const role = student.target_career_role || 'Software Developer';
    const lang = student.programming_language || 'Python';

    const items = [
      // 1st Year: Programming Foundation
      {
        year_stage: 1,
        title: `${lang} Syntax & Programming Basics`,
        description: `Master fundamental syntax, variables, data types, and arithmetic logic in ${lang}.`,
        category: 'Programming Foundation',
        order_index: 1,
        status: year > 1 ? 'completed' : 'in_progress',
        resources: ['Basics Video Series', 'Syntax Reference Guide', 'Interactive Exercises']
      },
      {
        year_stage: 1,
        title: 'Control Flow, Loops & Functions',
        description: 'Implement conditional branching (if/else), loops (for/while), and modular functions.',
        category: 'Programming Foundation',
        order_index: 2,
        status: year > 1 ? 'completed' : 'in_progress',
        resources: ['Pattern Printing Guide', 'Modular Code Workshop']
      },
      {
        year_stage: 1,
        title: 'Arrays, Lists & String Manipulation',
        description: 'Understand linear memory, indexing, two-pointer techniques, and string parsing algorithms.',
        category: 'Programming Foundation',
        order_index: 3,
        status: year > 1 ? 'completed' : 'pending',
        resources: ['Array Operations Cheat Sheet', 'String Problem Set']
      },
      {
        year_stage: 1,
        title: 'Object-Oriented Programming (OOP) & Git',
        description: 'Classes, objects, encapsulation, inheritance, polymorphism, plus Git commits and GitHub branching.',
        category: 'Programming Foundation',
        order_index: 4,
        status: year > 1 ? 'completed' : 'pending',
        resources: ['OOP Design Patterns', 'Git & GitHub Bootcamp']
      },

      // 2nd Year: Aptitude + Technical Core
      {
        year_stage: 2,
        title: 'Data Structures & Algorithms (Part 1)',
        description: 'Linked Lists, Stacks, Queues, Binary Trees, Recursion, and Big-O Time/Space Complexity.',
        category: 'Core CS',
        order_index: 5,
        status: year > 2 ? 'completed' : (year === 2 ? 'in_progress' : 'locked'),
        resources: ['DSA Visualization Tool', '50 Curated Coding Questions']
      },
      {
        year_stage: 2,
        title: 'DBMS, Relational Modeling & SQL Queries',
        description: 'ER diagrams, Normalization (1NF-3NF), Joins, Aggregations, Indexing, and ACID transactions.',
        category: 'Core CS',
        order_index: 6,
        status: year > 2 ? 'completed' : (year === 2 ? 'in_progress' : 'locked'),
        resources: ['SQL Interactive Sandbox', 'Schema Optimization Handbook']
      },
      {
        year_stage: 2,
        title: 'Operating Systems & Computer Networks',
        description: 'Process scheduling, threads, synchronization, memory management, OSI/TCP layers, routing, and DNS.',
        category: 'Core CS',
        order_index: 7,
        status: year > 2 ? 'completed' : (year === 2 ? 'pending' : 'locked'),
        resources: ['OS Interview Notes', 'Network Packet Tracing Demos']
      },
      {
        year_stage: 2,
        title: 'Quantitative & Logical Aptitude Essentials',
        description: 'Speed math, percentages, ratios, time & work, probability, syllogisms, and seating arrangements.',
        category: 'Aptitude',
        order_index: 8,
        status: year > 2 ? 'completed' : (year === 2 ? 'pending' : 'locked'),
        resources: ['Aptitude Shortcut Formulas', 'Timed Speed Tests']
      },

      // 3rd Year: Placement Training
      {
        year_stage: 3,
        title: 'Advanced DSA & LeetCode Patterns',
        description: 'Dynamic Programming, Graph algorithms (BFS/DFS, Dijkstra), Greedy approaches, and Backtracking.',
        category: 'Placement Prep',
        order_index: 9,
        status: year > 3 ? 'completed' : (year === 3 ? 'in_progress' : 'locked'),
        resources: ['DP Patterns Sheet', 'Blind 75 Problem Set']
      },
      {
        year_stage: 3,
        title: `${role} Capstone Project & Deployment`,
        description: `Build and deploy a full-featured production-ready application demonstrating ${role} competencies.`,
        category: 'Placement Prep',
        order_index: 10,
        status: year > 3 ? 'completed' : (year === 3 ? 'in_progress' : 'locked'),
        resources: ['System Architecture Templates', 'Cloud Deployment Guide']
      },
      {
        year_stage: 3,
        title: 'Technical Interview Mastery & System Design',
        description: 'Scalable architecture, caching, microservices, load balancing, and whiteboard communication.',
        category: 'Placement Prep',
        order_index: 11,
        status: year > 3 ? 'completed' : (year === 3 ? 'pending' : 'locked'),
        resources: ['System Design Primer', 'Mock Interview Transcripts']
      },
      {
        year_stage: 3,
        title: 'ATS Resume Engineering & Portfolio Building',
        description: 'Draft impact-oriented bullet points (STAR methodology), showcase GitHub, and pass ATS screening.',
        category: 'Placement Prep',
        order_index: 12,
        status: year > 3 ? 'completed' : (year === 3 ? 'pending' : 'locked'),
        resources: ['Tech Resume Template (FAANG-ready)', 'Action Verbs Lexicon']
      },

      // 4th Year: Job Preparation & Offers
      {
        year_stage: 4,
        title: 'Top Tier & Product Company Test Prep',
        description: 'Company-specific online assessment practice (Amazon, Google, Microsoft, TCS, Infosys, etc.).',
        category: 'Company Prep',
        order_index: 13,
        status: year === 4 ? 'in_progress' : 'locked',
        resources: ['Company Question Bank', 'Online Assessment Simulator']
      },
      {
        year_stage: 4,
        title: 'Live AI & Peer Mock Interviews',
        description: 'Simulate high-pressure technical, behavioral, and managerial rounds with detailed feedback.',
        category: 'Company Prep',
        order_index: 14,
        status: year === 4 ? 'in_progress' : 'locked',
        resources: ['Behavioral Questions STAR Bank', 'AI Voice Simulator']
      },
      {
        year_stage: 4,
        title: 'Job Applications & Pipeline Management',
        description: 'Apply to verified campus drives and off-campus listings, track statuses, and schedule interviews.',
        category: 'Job Applications',
        order_index: 15,
        status: year === 4 ? 'in_progress' : 'locked',
        resources: ['Campus Placement Portal', 'Cold Emailing Guide']
      },
      {
        year_stage: 4,
        title: 'Offer Evaluation & Pre-Joining Prep',
        description: 'CTC breakdown, equity, joining guidelines, probation terms, and enterprise tech onboarding.',
        category: 'Job Applications',
        order_index: 16,
        status: year === 4 ? 'pending' : 'locked',
        resources: ['Offer Letter Checklist', 'First 90 Days Handbook']
      }
    ];

    return {
      title: `${role} Career Roadmap (${year}${getYearSuffix(year)} Year)`,
      target_role: role,
      current_stage: `Year ${year} Focus Stage`,
      items
    };
  }
}

function getYearSuffix(year) {
  if (year === 1) return 'st';
  if (year === 2) return 'nd';
  if (year === 3) return 'rd';
  return 'th';
}

module.exports = RoadmapEngine;
