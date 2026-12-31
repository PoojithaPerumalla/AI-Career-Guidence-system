const bcrypt = require('bcryptjs');
const db = require('./index');
const AutomationEngine = require('../services/AutomationEngine');
const MarksMemoEngine = require('../services/MarksMemoEngine');
const AcademicsEngine = require('../services/AcademicsEngine');

function seedDatabase() {
  console.log('🔄 Initializing database schema...');
  db.initSchema();

  console.log('🌱 Seeding departments...');
  const departments = [
    { code: 'CSE', name: 'Computer Science & Engineering', description: 'Computing theory, algorithms, software engineering, and systems.' },
    { code: 'IT', name: 'Information Technology', description: 'Enterprise software, web technologies, databases, and networking.' },
    { code: 'AI & DS', name: 'Artificial Intelligence & Data Science', description: 'Machine learning, statistics, data pipelines, and deep neural networks.' },
    { code: 'ECE', name: 'Electronics & Communication Engineering', description: 'Embedded systems, VLSI, signal processing, and IoT.' },
    { code: 'EEE', name: 'Electrical & Electronics Engineering', description: 'Power systems, circuit analysis, and automated controls.' },
    { code: 'Mechanical', name: 'Mechanical Engineering', description: 'Thermodynamics, mechanics, robotics, and CAD design.' },
    { code: 'Civil', name: 'Civil Engineering', description: 'Structural engineering, geotechnics, and urban infrastructure.' }
  ];

  departments.forEach(dept => {
    db.run(
      `INSERT OR IGNORE INTO departments (code, name, description) VALUES (?, ?, ?)`,
      [dept.code, dept.name, dept.description]
    );
  });

  console.log('🌱 Seeding skills...');
  const skills = [
    { name: 'Python', category: 'programming', description: 'General-purpose dynamic language for backend, scripts, and ML.', target_benchmark: 85 },
    { name: 'Java', category: 'programming', description: 'Enterprise OOP language, JVM architecture, and Spring framework.', target_benchmark: 85 },
    { name: 'JavaScript', category: 'programming', description: 'Modern ECMAScript, asynchronous I/O, and DOM/Node.', target_benchmark: 85 },
    { name: 'C++', category: 'programming', description: 'High-performance systems programming, STL, and memory pointers.', target_benchmark: 80 },
    { name: 'Data Structures', category: 'core_cs', description: 'Arrays, linked lists, trees, graphs, heaps, hash tables.', target_benchmark: 85 },
    { name: 'Algorithms', category: 'core_cs', description: 'Sorting, searching, recursion, dynamic programming, greedy methods.', target_benchmark: 80 },
    { name: 'DBMS & SQL', category: 'core_cs', description: 'Relational design, normalization, ACID properties, indexing, complex joins.', target_benchmark: 80 },
    { name: 'Operating Systems', category: 'core_cs', description: 'Process synchronization, memory management, file systems, concurrency.', target_benchmark: 75 },
    { name: 'Computer Networks', category: 'core_cs', description: 'OSI model, TCP/IP stack, HTTP/HTTPS, routing, socket programming.', target_benchmark: 75 },
    { name: 'Git & GitHub', category: 'tools', description: 'Version control, branching strategies, pull requests, merge conflicts.', target_benchmark: 80 },
    { name: 'Quantitative Aptitude', category: 'aptitude', description: 'Speed math, percentages, ratios, time & work, probability.', target_benchmark: 80 },
    { name: 'Logical Reasoning', category: 'aptitude', description: 'Deductive reasoning, syllogisms, series, analytical puzzles.', target_benchmark: 80 },
    { name: 'React.js', category: 'web', description: 'Frontend component state, hooks, virtual DOM, performance tuning.', target_benchmark: 80 },
    { name: 'Node.js & Express', category: 'web', description: 'Server-side runtime, REST APIs, middleware, authentication.', target_benchmark: 80 },
    { name: 'Machine Learning', category: 'data', description: 'Supervised/unsupervised models, scikit-learn, feature engineering.', target_benchmark: 80 },
    { name: 'Cloud & Docker', category: 'cloud', description: 'Containerization, microservices, AWS/GCP essentials, deployment.', target_benchmark: 75 }
  ];

  skills.forEach(skill => {
    db.run(
      `INSERT OR IGNORE INTO skills (name, category, description, target_benchmark) VALUES (?, ?, ?, ?)`,
      [skill.name, skill.category, skill.description, skill.target_benchmark]
    );
  });

  console.log('🌱 Seeding courses & lessons...');
  const courses = [
    {
      title: 'Programming Foundations & Logic Building',
      slug: 'programming-foundations',
      description: 'Master variables, conditionals, loops, functions, and memory basics in modern high-level languages.',
      category: 'Programming',
      level: 'beginner',
      target_year: 1,
      icon_name: 'Code2',
      estimated_hours: 18,
      lessons: [
        { module: 'Module 1: Language Syntax', title: 'Variables, Constants & Data Types', duration: 25 },
        { module: 'Module 1: Language Syntax', title: 'Arithmetic, Logical & Bitwise Operators', duration: 30 },
        { module: 'Module 2: Flow Control', title: 'Conditional Branching (if, else if, switch)', duration: 35 },
        { module: 'Module 2: Flow Control', title: 'Loops & Iterations (for, while, nested loops)', duration: 40 },
        { module: 'Module 3: Functions & Arrays', title: 'Modular Programming: Functions & Scope', duration: 45 },
        { module: 'Module 3: Functions & Arrays', title: '1D & 2D Arrays and Matrix Traversal', duration: 50 }
      ]
    },
    {
      title: 'Object-Oriented Programming & Version Control',
      slug: 'oop-and-git',
      description: 'Learn classes, encapsulation, inheritance, polymorphism, abstraction, and master Git/GitHub workflows.',
      category: 'Software Engineering',
      level: 'beginner',
      target_year: 1,
      icon_name: 'FolderGit2',
      estimated_hours: 15,
      lessons: [
        { module: 'Module 1: OOP Core', title: 'Classes, Objects, and Constructors', duration: 30 },
        { module: 'Module 1: OOP Core', title: 'Encapsulation & Access Modifiers', duration: 30 },
        { module: 'Module 2: OOP Advanced', title: 'Inheritance & Method Overriding', duration: 45 },
        { module: 'Module 2: OOP Advanced', title: 'Polymorphism & Abstract Interfaces', duration: 45 },
        { module: 'Module 3: Version Control', title: 'Git Basics: Init, Add, Commit, and Status', duration: 30 },
        { module: 'Module 3: Version Control', title: 'GitHub Branching, Pull Requests & Merging', duration: 40 }
      ]
    },
    {
      title: 'Data Structures & Algorithms Masterclass',
      slug: 'dsa-masterclass',
      description: 'Comprehensive guide to linear and non-linear data structures, asymptotic Big-O analysis, and algorithms.',
      category: 'Core Computer Science',
      level: 'intermediate',
      target_year: 2,
      icon_name: 'Binary',
      estimated_hours: 32,
      lessons: [
        { module: 'Module 1: Complexity & Linear DS', title: 'Big-O Time and Space Complexity Analysis', duration: 40 },
        { module: 'Module 1: Complexity & Linear DS', title: 'Singly and Doubly Linked Lists', duration: 50 },
        { module: 'Module 1: Complexity & Linear DS', title: 'Stacks, Queues, and Deques with Applications', duration: 45 },
        { module: 'Module 2: Non-Linear DS', title: 'Binary Trees, BST, and Tree Traversals', duration: 60 },
        { module: 'Module 2: Non-Linear DS', title: 'Heaps and Priority Queues', duration: 45 },
        { module: 'Module 3: Advanced Algorithms', title: 'Recursion and Backtracking Strategies', duration: 55 },
        { module: 'Module 3: Advanced Algorithms', title: 'Dynamic Programming: 1D and 2D Memoization', duration: 75 }
      ]
    },
    {
      title: 'Database Systems & SQL Optimization',
      slug: 'dbms-sql-optimization',
      description: 'Relational data modeling, SQL queries, indexing strategies, normalization, and ACID transaction isolation.',
      category: 'Core Computer Science',
      level: 'intermediate',
      target_year: 2,
      icon_name: 'Database',
      estimated_hours: 22,
      lessons: [
        { module: 'Module 1: Relational Foundations', title: 'Relational Model, Keys & ER Diagrams', duration: 35 },
        { module: 'Module 1: Relational Foundations', title: 'Normalization: 1NF, 2NF, 3NF, and BCNF', duration: 45 },
        { module: 'Module 2: SQL in Practice', title: 'Complex Queries: Joins, Subqueries & Aggregates', duration: 50 },
        { module: 'Module 2: SQL in Practice', title: 'Window Functions & Common Table Expressions (CTEs)', duration: 45 },
        { module: 'Module 3: Internals', title: 'B-Tree Indexing and Query Execution Plans', duration: 40 },
        { module: 'Module 3: Internals', title: 'ACID Properties, Concurrency, and Transactions', duration: 50 }
      ]
    },
    {
      title: 'Campus Aptitude & Logical Reasoning Mastery',
      slug: 'aptitude-mastery',
      description: 'Speed mathematics, quantitative shortcuts, logical deduction, and verbal aptitude for campus placement tests.',
      category: 'Aptitude',
      level: 'intermediate',
      target_year: 2,
      icon_name: 'Calculator',
      estimated_hours: 20,
      lessons: [
        { module: 'Module 1: Quantitative', title: 'Speed Arithmetic, Percentages & Profit/Loss', duration: 40 },
        { module: 'Module 1: Quantitative', title: 'Ratios, Proportions, and Averages', duration: 35 },
        { module: 'Module 1: Quantitative', title: 'Time, Speed, Distance & Work Calculations', duration: 45 },
        { module: 'Module 2: Reasoning', title: 'Number Series, Syllogisms & Seating Arrangements', duration: 40 },
        { module: 'Module 2: Reasoning', title: 'Data Interpretation: Bar Charts and Pie Graphs', duration: 40 }
      ]
    },
    {
      title: 'Full-Stack Web Engineering with React & Node',
      slug: 'fullstack-engineering',
      description: 'Build modern responsive full-stack applications with React, Express, REST APIs, and database integration.',
      category: 'Web Development',
      level: 'advanced',
      target_year: 3,
      icon_name: 'Layers',
      estimated_hours: 36,
      lessons: [
        { module: 'Module 1: Frontend', title: 'React 18 Architecture: State, Hooks & Context', duration: 50 },
        { module: 'Module 1: Frontend', title: 'Tailwind CSS & Responsive UI/UX Patterns', duration: 45 },
        { module: 'Module 2: Backend', title: 'Node.js, Express & RESTful API Architecture', duration: 55 },
        { module: 'Module 2: Backend', title: 'JWT Authentication, Middleware & Security', duration: 50 },
        { module: 'Module 3: Integration & Deployment', title: 'Database Integration and State Synchronization', duration: 60 },
        { module: 'Module 3: Integration & Deployment', title: 'Dockerizing Full-Stack Apps and CI/CD', duration: 45 }
      ]
    },
    {
      title: 'High-Level System Design & Scalability',
      slug: 'system-design',
      description: 'Architecting large-scale distributed systems, load balancers, caching, microservices, and message brokers.',
      category: 'System Design',
      level: 'advanced',
      target_year: 3,
      icon_name: 'Cpu',
      estimated_hours: 24,
      lessons: [
        { module: 'Module 1: Fundamentals', title: 'Horizontal vs Vertical Scaling, Load Balancing', duration: 40 },
        { module: 'Module 1: Fundamentals', title: 'Caching Strategies: Redis, Memcached & CDN', duration: 45 },
        { module: 'Module 2: Distributed Architecture', title: 'Database Sharding, Replication & CAP Theorem', duration: 50 },
        { module: 'Module 2: Distributed Architecture', title: 'Message Queues (Kafka/RabbitMQ) & Async Workers', duration: 45 }
      ]
    },
    {
      title: 'Product Company Placement Accelerator',
      slug: 'placement-accelerator',
      description: 'Comprehensive crash course on live coding rounds, behavioral STAR questions, ATS resume tailoring, and offers.',
      category: 'Placement Preparation',
      level: 'advanced',
      target_year: 4,
      icon_name: 'Award',
      estimated_hours: 20,
      lessons: [
        { module: 'Module 1: Technical Interviews', title: 'Solving Algorithmic Live Coding Rounds under Pressure', duration: 50 },
        { module: 'Module 1: Technical Interviews', title: 'Computer Science Core Interview Crash Course', duration: 60 },
        { module: 'Module 2: Behavioral & HR', title: 'The STAR Method for Behavioral & Leadership Rounds', duration: 40 },
        { module: 'Module 2: Behavioral & HR', title: 'ATS Resume Engineering & Portfolio Presentation', duration: 45 },
        { module: 'Module 3: Placements', title: 'Offer Letter Evaluation & Salary Negotiation', duration: 30 }
      ]
    }
  ];

  courses.forEach(c => {
    const courseRes = db.run(
      `INSERT OR IGNORE INTO courses (title, slug, description, category, level, target_year, icon_name, estimated_hours)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [c.title, c.slug, c.description, c.category, c.level, c.target_year, c.icon_name, c.estimated_hours]
    );

    const courseRecord = db.get('SELECT id FROM courses WHERE slug = ?', [c.slug]);
    if (courseRecord) {
      c.lessons.forEach((l, idx) => {
        db.run(
          `INSERT OR IGNORE INTO lessons (course_id, module_title, title, order_index, duration_minutes)
           VALUES (?, ?, ?, ?, ?)`,
          [courseRecord.id, l.module, l.title, idx + 1, l.duration]
        );
      });
    }
  });

  console.log('🌱 Seeding coding problems...');
  const problems = [
    {
      title: 'Two Sum Problem',
      slug: 'two-sum',
      difficulty: 'Easy',
      category: 'Arrays',
      description: 'Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.',
      input_format: 'First line contains integer n, followed by array elements, last line contains target.',
      output_format: 'Two indices separated by space.',
      constraints: '2 <= nums.length <= 10^4, -10^9 <= nums[i] <= 10^9',
      sample_input: 'nums = [2,7,11,15], target = 9',
      sample_output: '[0,1]',
      starter_code: {
        python: 'def two_sum(nums, target):\n    # Write your solution here\n    seen = {}\n    for i, num in enumerate(nums):\n        comp = target - num\n        if comp in seen:\n            return [seen[comp], i]\n        seen[num] = i\n    return []',
        javascript: 'function twoSum(nums, target) {\n    // Write your solution here\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const comp = target - nums[i];\n        if (map.has(comp)) return [map.get(comp), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}',
        java: 'class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{0, 1};\n    }\n}',
        cpp: '#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        return {0, 1};\n    }\n};'
      },
      points: 20
    },
    {
      title: 'Valid Parentheses',
      slug: 'valid-parentheses',
      difficulty: 'Easy',
      category: 'Strings',
      description: 'Given a string `s` containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.\n\nAn input string is valid if open brackets are closed by the same type of brackets in the correct order.',
      input_format: 'String s containing bracket characters.',
      output_format: 'Boolean: true or false.',
      constraints: '1 <= s.length <= 10^4',
      sample_input: 's = "()[]{}"',
      sample_output: 'true',
      starter_code: {
        python: 'def is_valid(s: str) -> bool:\n    stack = []\n    mapping = {")": "(", "}": "{", "]": "["}\n    for char in s:\n        if char in mapping:\n            top = stack.pop() if stack else "#"\n            if mapping[char] != top:\n                return False\n        else:\n            stack.append(char)\n    return not stack',
        javascript: 'function isValid(s) {\n    const stack = [];\n    const map = { ")": "(", "}": "{", "]": "[" };\n    for (const char of s) {\n        if (map[char]) {\n            if (stack.pop() !== map[char]) return false;\n        } else {\n            stack.push(char);\n        }\n    }\n    return stack.length === 0;\n}'
      },
      points: 20
    },
    {
      title: 'Reverse Linked List',
      slug: 'reverse-linked-list',
      difficulty: 'Easy',
      category: 'Linked Lists',
      description: 'Given the `head` of a singly linked list, reverse the list, and return the reversed list head.',
      input_format: 'Values of linked list nodes separated by comma.',
      output_format: 'Reversed list nodes.',
      constraints: 'Number of nodes is in range [0, 5000].',
      sample_input: '[1,2,3,4,5]',
      sample_output: '[5,4,3,2,1]',
      starter_code: {
        python: 'def reverse_list(head):\n    prev = None\n    curr = head\n    while curr:\n        nxt = curr.next\n        curr.next = prev\n        prev = curr\n        curr = nxt\n    return prev',
        javascript: 'function reverseList(head) {\n    let prev = null;\n    let curr = head;\n    while (curr) {\n        let next = curr.next;\n        curr.next = prev;\n        prev = curr;\n        curr = next;\n    }\n    return prev;\n}'
      },
      points: 20
    },
    {
      title: 'Longest Substring Without Repeating Characters',
      slug: 'longest-substring-without-repeating-characters',
      difficulty: 'Medium',
      category: 'Strings',
      description: 'Given a string `s`, find the length of the longest substring without repeating characters.',
      input_format: 'Single line string s.',
      output_format: 'Integer length of substring.',
      constraints: '0 <= s.length <= 5 * 10^4',
      sample_input: 's = "abcabcbb"',
      sample_output: '3 (explanation: "abc")',
      starter_code: {
        python: 'def length_of_longest_substring(s: str) -> int:\n    char_set = set()\n    left = 0\n    res = 0\n    for right in range(len(s)):\n        while s[right] in char_set:\n            char_set.remove(s[left])\n            left += 1\n        char_set.add(s[right])\n        res = max(res, right - left + 1)\n    return res',
        javascript: 'function lengthOfLongestSubstring(s) {\n    let set = new Set();\n    let left = 0, maxLen = 0;\n    for (let right = 0; right < s.length; right++) {\n        while (set.has(s[right])) {\n            set.delete(s[left]);\n            left++;\n        }\n        set.add(s[right]);\n        maxLen = Math.max(maxLen, right - left + 1);\n    }\n    return maxLen;\n}'
      },
      points: 35
    },
    {
      title: 'Binary Tree Level Order Traversal',
      slug: 'binary-tree-level-order-traversal',
      difficulty: 'Medium',
      category: 'Trees',
      description: 'Given the root of a binary tree, return the level order traversal of its nodes values (i.e., from left to right, level by level).',
      input_format: 'Root node of binary tree.',
      output_format: '2D array of levels.',
      constraints: 'Number of nodes is in range [0, 2000].',
      sample_input: 'root = [3,9,20,null,null,15,7]',
      sample_output: '[[3],[9,20],[15,7]]',
      starter_code: {
        python: 'def level_order(root):\n    if not root: return []\n    res, queue = [], [root]\n    while queue:\n        level = []\n        for _ in range(len(queue)):\n            node = queue.pop(0)\n            level.append(node.val)\n            if node.left: queue.append(node.left)\n            if node.right: queue.append(node.right)\n        res.append(level)\n    return res',
        javascript: 'function levelOrder(root) {\n    if (!root) return [];\n    const res = [], q = [root];\n    while (q.length) {\n        const len = q.length, level = [];\n        for (let i = 0; i < len; i++) {\n            const node = q.shift();\n            level.push(node.val);\n            if (node.left) q.push(node.left);\n            if (node.right) q.push(node.right);\n        }\n        res.push(level);\n    }\n    return res;\n}'
      },
      points: 40
    },
    {
      title: 'Coin Change (Min Coins Required)',
      slug: 'coin-change',
      difficulty: 'Medium',
      category: 'DP',
      description: 'You are given an integer array `coins` representing coins of different denominations and an integer `amount`. Return the fewest number of coins that you need to make up that amount.',
      input_format: 'First line: coins array. Second line: amount.',
      output_format: 'Integer minimum coins count, or -1 if impossible.',
      constraints: '1 <= coins.length <= 12, 0 <= amount <= 10^4',
      sample_input: 'coins = [1,2,5], amount = 11',
      sample_output: '3 (explanation: 5 + 5 + 1)',
      starter_code: {
        python: 'def coin_change(coins, amount):\n    dp = [float("inf")] * (amount + 1)\n    dp[0] = 0\n    for coin in coins:\n        for x in range(coin, amount + 1):\n            dp[x] = min(dp[x], dp[x - coin] + 1)\n    return dp[amount] if dp[amount] != float("inf") else -1',
        javascript: 'function coinChange(coins, amount) {\n    const dp = new Array(amount + 1).fill(Infinity);\n    dp[0] = 0;\n    for (const coin of coins) {\n        for (let i = coin; i <= amount; i++) {\n            dp[i] = Math.min(dp[i], dp[i - coin] + 1);\n        }\n    }\n    return dp[amount] === Infinity ? -1 : dp[amount];\n}'
      },
      points: 50
    },
    {
      title: 'Trapping Rain Water',
      slug: 'trapping-rain-water',
      difficulty: 'Hard',
      category: 'Arrays',
      description: 'Given `n` non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
      input_format: 'Elevation array.',
      output_format: 'Integer total trapped units of water.',
      constraints: 'n == height.length, 1 <= n <= 2 * 10^4',
      sample_input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
      sample_output: '6',
      starter_code: {
        python: 'def trap(height):\n    if not height: return 0\n    l, r = 0, len(height) - 1\n    left_max, right_max = height[l], height[r]\n    water = 0\n    while l < r:\n        if left_max < right_max:\n            l += 1\n            left_max = max(left_max, height[l])\n            water += left_max - height[l]\n        else:\n            r -= 1\n            right_max = max(right_max, height[r])\n            water += right_max - height[r]\n    return water',
        javascript: 'function trap(height) {\n    let l = 0, r = height.length - 1;\n    let leftMax = 0, rightMax = 0, water = 0;\n    while (l < r) {\n        if (height[l] < height[r]) {\n            if (height[l] >= leftMax) leftMax = height[l];\n            else water += leftMax - height[l];\n            l++;\n        } else {\n            if (height[r] >= rightMax) rightMax = height[r];\n            else water += rightMax - height[r];\n            r--;\n        }\n    }\n    return water;\n}'
      },
      points: 60
    }
  ];

  problems.forEach(p => {
    db.run(
      `INSERT OR IGNORE INTO coding_problems (title, slug, difficulty, category, description, input_format, output_format, constraints, sample_input, sample_output, starter_code_json, points)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [p.title, p.slug, p.difficulty, p.category, p.description, p.input_format, p.output_format, p.constraints, p.sample_input, p.sample_output, JSON.stringify(p.starter_code), p.points]
    );
  });

  console.log('🌱 Seeding assessments & questions...');
  const assessments = [
    { title: 'Quantitative & Logical Aptitude Test', category: 'aptitude', target_role: 'All Roles', target_year: 2, duration_minutes: 20, total_questions: 6, passing_score: 60 },
    { title: 'Core Computer Science & Technical Diagnostic', category: 'technical', target_role: 'Software Developer', target_year: 2, duration_minutes: 25, total_questions: 6, passing_score: 65 },
    { title: 'Full-Stack Architecture & Web Assessment', category: 'role_readiness', target_role: 'Full Stack Developer', target_year: 3, duration_minutes: 30, total_questions: 6, passing_score: 70 }
  ];

  assessments.forEach(a => {
    db.run(
      `INSERT OR IGNORE INTO assessments (title, category, target_role, target_year, duration_minutes, total_questions, passing_score)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [a.title, a.category, a.target_role, a.target_year, a.duration_minutes, a.total_questions, a.passing_score]
    );
  });

  const aptitudeQuestions = [
    {
      category: 'aptitude',
      question_text: 'A train running at a speed of 72 km/hr crosses a platform of length 250 meters in 26 seconds. What is the length of the train in meters?',
      option_a: '220 m',
      option_b: '270 m',
      option_c: '300 m',
      option_d: '240 m',
      correct_option: 'B',
      explanation: 'Speed = 72 * (5/18) = 20 m/s. Total distance = speed * time = 20 * 26 = 520 m. Train length = 520 - 250 = 270 m.',
      difficulty: 'medium'
    },
    {
      category: 'aptitude',
      question_text: 'A and B can finish a project in 12 days. B and C can do it in 15 days, while C and A can do it in 20 days. In how many days can A alone finish the project?',
      option_a: '25 days',
      option_b: '30 days',
      option_c: '20 days',
      option_d: '40 days',
      correct_option: 'B',
      explanation: '2*(A+B+C) = 1/12 + 1/15 + 1/20 = (5+4+3)/60 = 12/60 = 1/5. So (A+B+C) = 1/10 per day. A alone = (A+B+C) - (B+C) = 1/10 - 1/15 = 1/30. A takes 30 days.',
      difficulty: 'medium'
    },
    {
      category: 'aptitude',
      question_text: 'The price of an item is increased by 25% and then decreased by 20%. What is the net change in price?',
      option_a: '0% change (stays same)',
      option_b: '5% increase',
      option_c: '5% decrease',
      option_d: '2.5% increase',
      correct_option: 'A',
      explanation: 'Net change = x + y + (xy/100) = 25 - 20 - (500/100) = 5 - 5 = 0%. No change.',
      difficulty: 'easy'
    },
    {
      category: 'aptitude',
      question_text: 'In a class of 60 students, 40 play Cricket, 30 play Football, and 15 play both. How many students play neither sport?',
      option_a: '10',
      option_b: '5',
      option_c: '15',
      option_d: '8',
      correct_option: 'B',
      explanation: 'Total playing at least one = 40 + 30 - 15 = 55. Students playing neither = 60 - 55 = 5.',
      difficulty: 'easy'
    },
    {
      category: 'technical',
      question_text: 'What is the worst-case time complexity of searching for an element in an unbalanced Binary Search Tree (BST)?',
      option_a: 'O(log n)',
      option_b: 'O(n)',
      option_c: 'O(1)',
      option_d: 'O(n log n)',
      correct_option: 'B',
      explanation: 'When a BST is completely unbalanced (skewed like a linked list), searching requires traversing every node, leading to O(n) worst-case time.',
      difficulty: 'easy'
    },
    {
      category: 'technical',
      question_text: 'Which normal form guarantees the removal of transitive functional dependencies?',
      option_a: 'First Normal Form (1NF)',
      option_b: 'Second Normal Form (2NF)',
      option_c: 'Third Normal Form (3NF)',
      option_d: 'Boyce-Codd Normal Form (BCNF)',
      correct_option: 'C',
      explanation: '3NF requires that a relation is in 2NF and no non-prime attribute is transitively dependent on any candidate key.',
      difficulty: 'medium'
    },
    {
      category: 'technical',
      question_text: 'Which HTTP status code signifies that a resource has been successfully created on the server?',
      option_a: '200 OK',
      option_b: '201 Created',
      option_c: '204 No Content',
      option_d: '202 Accepted',
      correct_option: 'B',
      explanation: 'HTTP 201 Created indicates that the request has succeeded and led to the creation of a new resource.',
      difficulty: 'easy'
    },
    {
      category: 'technical',
      question_text: 'In Operating Systems, which of the following conditions is NOT required for a deadlock to occur (Coffman conditions)?',
      option_a: 'Mutual Exclusion',
      option_b: 'Preemption Allowed',
      option_c: 'Hold and Wait',
      option_d: 'Circular Wait',
      correct_option: 'B',
      explanation: 'Deadlock requires NO PREEMPTION (resources cannot be forcibly reclaimed). If preemption is allowed, deadlocks can be broken.',
      difficulty: 'medium'
    }
  ];

  const firstAssessment = db.get('SELECT id FROM assessments LIMIT 1');
  if (firstAssessment) {
    aptitudeQuestions.forEach(q => {
      db.run(
        `INSERT OR IGNORE INTO questions (assessment_id, category, question_text, option_a, option_b, option_c, option_d, correct_option, explanation, difficulty)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [firstAssessment.id, q.category, q.question_text, q.option_a, q.option_b, q.option_c, q.option_d, q.correct_option, q.explanation, q.difficulty]
      );
    });
  }

  console.log('🌱 Seeding jobs...');
  const jobs = [
    {
      company_name: 'Google',
      company_logo: 'https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?w=100&h=100&fit=crop',
      role_title: 'Associate Software Engineer',
      location: 'Bangalore / Hyderabad, India',
      job_type: 'Full-Time',
      min_cgpa: 8.0,
      eligible_departments: ['CSE', 'IT', 'AI & DS', 'ECE'],
      eligible_years: [4],
      required_skills: ['Data Structures', 'Algorithms', 'Java', 'C++', 'System Design'],
      package_lpa: 28.5,
      application_deadline: '2026-10-30',
      description: 'Join Google engineering teams to build products serving billions. Focus on distributed algorithms, scalable backend services, and cloud systems.'
    },
    {
      company_name: 'Microsoft',
      company_logo: 'https://images.unsplash.com/photo-1642543492481-44e81e3914a7?w=100&h=100&fit=crop',
      role_title: 'Software Development Engineer I (Azure)',
      location: 'Hyderabad, India',
      job_type: 'Full-Time',
      min_cgpa: 7.5,
      eligible_departments: ['CSE', 'IT', 'AI & DS'],
      eligible_years: [4],
      required_skills: ['C++', 'C#', 'Data Structures', 'Operating Systems', 'Cloud & Docker'],
      package_lpa: 24.0,
      application_deadline: '2026-11-15',
      description: 'Develop next-generation cloud infrastructure on Microsoft Azure. Work on distributed storage, kernel virtualization, and ultra-high reliability systems.'
    },
    {
      company_name: 'Amazon',
      company_logo: 'https://images.unsplash.com/photo-1523474253246-6cb059e86311?w=100&h=100&fit=crop',
      role_title: 'Software Development Engineer - Intern',
      location: 'Bangalore, India',
      job_type: 'Internship',
      min_cgpa: 7.0,
      eligible_departments: ['CSE', 'IT', 'AI & DS', 'ECE', 'EEE'],
      eligible_years: [3, 4],
      required_skills: ['Java', 'Data Structures', 'Algorithms', 'DBMS & SQL'],
      package_lpa: 18.0,
      application_deadline: '2026-10-15',
      description: '6-month intensive engineering internship with high PPO conversion rate. Build customer-facing e-commerce services and cloud APIs.'
    },
    {
      company_name: 'Razorpay',
      company_logo: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=100&h=100&fit=crop',
      role_title: 'Frontend / Full-Stack Engineer',
      location: 'Bangalore, India',
      job_type: 'Full-Time',
      min_cgpa: 6.5,
      eligible_departments: ['CSE', 'IT', 'AI & DS'],
      eligible_years: [4],
      required_skills: ['JavaScript', 'React.js', 'Node.js & Express', 'REST APIs & System Design'],
      package_lpa: 16.0,
      application_deadline: '2026-11-01',
      description: 'Shape payment experiences for millions of merchants. High ownership, cutting-edge modern web stack with React, TypeScript, and microfrontends.'
    },
    {
      company_name: 'Deloitte',
      company_logo: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=100&h=100&fit=crop',
      role_title: 'Analyst - Cloud & Data Engineering',
      location: 'Mumbai / Pune, India',
      job_type: 'Full-Time',
      min_cgpa: 6.5,
      eligible_departments: ['CSE', 'IT', 'AI & DS', 'ECE', 'EEE', 'Mechanical', 'Civil'],
      eligible_years: [4],
      required_skills: ['Python', 'SQL & Database Queries', 'Quantitative Aptitude', 'Cloud Providers (AWS/GCP)'],
      package_lpa: 9.5,
      application_deadline: '2026-11-20',
      description: 'Analyze enterprise datasets, architect cloud pipelines, and deliver data transformation solutions for global clients.'
    },
    {
      company_name: 'TCS Digital',
      company_logo: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=100&h=100&fit=crop',
      role_title: 'Digital Technology Innovator',
      location: 'Pan India',
      job_type: 'Full-Time',
      min_cgpa: 6.5,
      eligible_departments: ['CSE', 'IT', 'AI & DS', 'ECE', 'EEE'],
      eligible_years: [3, 4],
      required_skills: ['Python', 'Java', 'Data Structures', 'Quantitative Aptitude'],
      package_lpa: 7.5,
      application_deadline: '2026-12-10',
      description: 'Premium campus hiring track for high-performing engineering graduates with focus on AI, full stack development, and digital transformation.'
    }
  ];

  jobs.forEach(j => {
    db.run(
      `INSERT OR IGNORE INTO jobs (company_name, company_logo, role_title, location, job_type, min_cgpa, eligible_departments_json, eligible_years_json, required_skills_json, package_lpa, application_deadline, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        j.company_name,
        j.company_logo,
        j.role_title,
        j.location,
        j.job_type,
        j.min_cgpa,
        JSON.stringify(j.eligible_departments),
        JSON.stringify(j.eligible_years),
        JSON.stringify(j.required_skills),
        j.package_lpa,
        j.application_deadline,
        j.description
      ]
    );
  });

  console.log('🌱 Seeding Admin user...');
  const salt = bcrypt.genSaltSync(10);
  const adminHash = bcrypt.hashSync('Admin@123', salt);
  db.run(
    `INSERT OR IGNORE INTO users (email, password_hash, role) VALUES ('admin@campus2career.com', ?, 'admin')`,
    [adminHash]
  );

  console.log('🌱 Seeding 8 realistic students across 1st -> 4th Year...');
  const cseDept = db.get("SELECT id FROM departments WHERE code = 'CSE'")?.id || 1;
  const itDept = db.get("SELECT id FROM departments WHERE code = 'IT'")?.id || 2;
  const aidsDept = db.get("SELECT id FROM departments WHERE code = 'AI & DS'")?.id || 3;
  const eceDept = db.get("SELECT id FROM departments WHERE code = 'ECE'")?.id || 4;

  const sampleStudents = [
    // 1st Year Students (Focus: Programming Foundation)
    {
      name: 'Alex Kumar',
      email: 'alex.kumar@student.edu',
      idNum: '2026CSE014',
      deptId: cseDept,
      year: 1,
      sem: 2,
      lang: 'Python',
      role: 'Software Developer',
      goal: 'Land a software engineering role at a tier-1 product firm.',
      skills: 'Python, Basic Math, Logic, Git',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop'
    },
    {
      name: 'Priya Sharma',
      email: 'priya.sharma@student.edu',
      idNum: '2026AIDS042',
      deptId: aidsDept,
      year: 1,
      sem: 1,
      lang: 'Python',
      role: 'AI/ML Engineer',
      goal: 'Build intelligent recommendation systems and research neural models.',
      skills: 'Python, Linear Algebra, Statistics',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=120&h=120&fit=crop'
    },

    // 2nd Year Students (Focus: Aptitude + Technical Skills)
    {
      name: 'Rahul Verma',
      email: 'rahul.verma@student.edu',
      idNum: '2025IT088',
      deptId: itDept,
      year: 2,
      sem: 4,
      lang: 'JavaScript',
      role: 'Full Stack Developer',
      goal: 'Architect scalable web applications and master distributed APIs.',
      skills: 'JavaScript, HTML/CSS, React, Node.js, Git, SQL',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop'
    },
    {
      name: 'Ananya Patel',
      email: 'ananya.patel@student.edu',
      idNum: '2025ECE031',
      deptId: eceDept,
      year: 2,
      sem: 3,
      lang: 'C++',
      role: 'Cloud/DevOps Engineer',
      goal: 'Master microservice infrastructure, Linux internals, and cloud automation.',
      skills: 'C++, Linux, Computer Networks, Git',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop'
    },

    // 3rd Year Students (Focus: Placement Training)
    {
      name: 'Rohan Gupta',
      email: 'rohan.gupta@student.edu',
      idNum: '2024CSE112',
      deptId: cseDept,
      year: 3,
      sem: 6,
      lang: 'Java',
      role: 'Software Developer',
      goal: 'Crack SDE summer internship at Amazon or Microsoft.',
      skills: 'Java, Data Structures, Algorithms, DBMS & SQL, OS, Git & GitHub',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&h=120&fit=crop'
    },
    {
      name: 'Sneha Reddy',
      email: 'sneha.reddy@student.edu',
      idNum: '2024AIDS019',
      deptId: aidsDept,
      year: 3,
      sem: 5,
      lang: 'Python',
      role: 'Data Analyst',
      goal: 'Lead enterprise data visualization and predictive modeling teams.',
      skills: 'Python, SQL & Database Queries, Pandas, Quantitative Aptitude, Statistics',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=120&h=120&fit=crop'
    },
    {
      name: 'K. Sai Bhavani',
      email: 'bhavani.sai@student.edu',
      idNum: '23ND1A5407',
      deptId: aidsDept,
      year: 3,
      sem: 6,
      lang: 'Python',
      role: 'AI/ML Engineer',
      goal: 'Pioneer next-generation deep learning and big data analytics pipelines.',
      skills: 'Python, Machine Learning, Deep Learning, Big Data Analytics, Cloud Computing, SQL, Java',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop'
    },

    // 4th Year Students (Focus: Job Preparation & Offers)
    {
      name: 'Vikram Singh',
      email: 'vikram.singh@student.edu',
      idNum: '2023CSE007',
      deptId: cseDept,
      year: 4,
      sem: 8,
      lang: 'C++',
      role: 'Software Developer',
      goal: 'Secure high-impact Day-1 placement offer from Google or Microsoft.',
      skills: 'C++, Data Structures, Algorithms, System Design, Operating Systems, Computer Networks, DBMS & SQL, Git',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=120&h=120&fit=crop'
    },
    {
      name: 'Meera Nair',
      email: 'meera.nair@student.edu',
      idNum: '2023IT055',
      deptId: itDept,
      year: 4,
      sem: 7,
      lang: 'Python',
      role: 'Cybersecurity Analyst',
      goal: 'Defend enterprise infrastructure and prevent modern cyber threats.',
      skills: 'Python, Computer Networks, Linux, OS, Cryptography, Security Tools',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&h=120&fit=crop'
    }
  ];

  const defaultPasswordHash = bcrypt.hashSync('Student@123', salt);

  sampleStudents.forEach(st => {
    // 1. Insert user
    db.run(
      `INSERT OR IGNORE INTO users (email, password_hash, role) VALUES (?, ?, 'student')`,
      [st.email, defaultPasswordHash]
    );
    const user = db.get('SELECT id FROM users WHERE email = ?', [st.email]);

    // 2. Insert student profile
    db.run(
      `INSERT OR IGNORE INTO students (user_id, student_id_number, full_name, department_id, current_year, current_semester, programming_language, target_career_role, career_goal, existing_skills_text, avatar_url, streak_days)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [user.id, st.idNum, st.name, st.deptId, st.year, st.sem, st.lang, st.role, st.goal, st.skills, st.avatar, st.year * 3 + 2]
    );
    const student = db.get('SELECT id FROM students WHERE user_id = ?', [user.id]);

    // 3. Trigger Automation Engine onRegistration lifecycle
    AutomationEngine.onRegistration(student.id);

    // 4. Seed realistic activity for higher year students
    if (st.year >= 2) {
      // Add problem submissions
      const prob1 = db.get('SELECT id FROM coding_problems WHERE slug = ?', ['two-sum']);
      const prob2 = db.get('SELECT id FROM coding_problems WHERE slug = ?', ['valid-parentheses']);
      if (prob1) {
        AutomationEngine.onCodingSubmission(student.id, prob1.id, {
          language: st.lang,
          code: '// Solved with hash map',
          status: 'Accepted',
          test_cases_passed: 10,
          total_test_cases: 10
        });
      }
      if (prob2) {
        AutomationEngine.onCodingSubmission(student.id, prob2.id, {
          language: st.lang,
          code: '// Solved with stack',
          status: 'Accepted',
          test_cases_passed: 8,
          total_test_cases: 8
        });
      }

      // Add assessment attempt
      const assess = db.get('SELECT id FROM assessments LIMIT 1');
      if (assess) {
        AutomationEngine.onAssessmentCompletion(student.id, assess.id, {
          score: 5,
          totalMarks: 6,
          percentage: 83,
          passed: true,
          weakTopics: ['Aptitude - Time & Work']
        });
      }
    }

    if (st.year >= 3) {
      // Add resume upload
      AutomationEngine.onResumeUpload(
        student.id,
        `${st.name} | ${st.email} | Computer Science Engineer\nSkills: ${st.skills}, React, Node.js, Express, Docker, AWS, Postman.\nProjects:\n- Architected high-concurrency campus placement tracking portal using Node.js and SQL, reducing registration turnaround by 45%.\n- Developed real-time collaborative code runner handling 5,000+ executions with 99.9% uptime.\nLinks: github.com/student-dev, linkedin.com/in/student-dev.`
      );

      // Add mock interview
      AutomationEngine.onMockInterview(student.id, {
        roleCategory: 'Technical Interview',
        questionText: 'Can you explain the difference between processes and threads, and how context switching impacts CPU latency?',
        studentAnswer: 'A process is an executing program instance with its own independent virtual address space, memory pages, and system handles. A thread is a lightweight execution unit within a process that shares the code segment, heap, and open files, but has its own dedicated program counter, registers, and call stack. Context switching between processes incurs high latency because the MMU must flush the Translation Lookaside Buffer (TLB) and invalidate cache hierarchies. In contrast, switching between threads within the same process retains memory mappings, making it significantly faster with lower CPU overhead.'
      });
    }

    if (st.year === 4) {
      // Add job applications
      const googleJob = db.get("SELECT id FROM jobs WHERE company_name = 'Google'");
      const msJob = db.get("SELECT id FROM jobs WHERE company_name = 'Microsoft'");
      const amazonJob = db.get("SELECT id FROM jobs WHERE company_name = 'Amazon'");

      if (googleJob) {
        db.run("INSERT OR IGNORE INTO job_applications (student_id, job_id, status) VALUES (?, ?, 'Assessment')", [student.id, googleJob.id]);
      }
      if (msJob) {
        db.run("INSERT OR IGNORE INTO job_applications (student_id, job_id, status) VALUES (?, ?, 'Interview')", [student.id, msJob.id]);
      }
      if (amazonJob) {
        db.run("INSERT OR IGNORE INTO job_applications (student_id, job_id, status) VALUES (?, ?, 'Selected')", [student.id, amazonJob.id]);
      }

      // Update higher readiness score
      AutomationEngine.recalculateOverallReadiness(student.id);
    }

    // 5. Seed authentic semester results and subject marks memo
    const completedSems = Math.max(1, (st.year - 1) * 2 + (st.sem % 2 === 0 ? 1 : 0));
    MarksMemoEngine.generateDefaultSemesterData(student.id, Math.min(completedSems, 7));

    // 6. Sync JNTUK official academic data from 7 PDFs
    AcademicsEngine.syncStudentAcademicData(student.id, st.idNum);

    // For Rahul Verma (2025IT088), introduce a backlog in PH102 to demonstrate backlog detection and academic eligibility alert
    if (st.idNum === '2025IT088') {
      const phMark = db.get("SELECT id FROM student_marks WHERE student_id = ? AND subject_code = 'PH102'", [student.id]);
      if (phMark) {
        db.run(
          "UPDATE student_marks SET internal_marks = 12, external_marks = 22, total_marks = 34, grade = 'F', grade_point = 0, status = 'FAIL' WHERE id = ?",
          [phMark.id]
        );
        MarksMemoEngine.getStudentAcademicSummary(student.id);
      }
    }
  });

  console.log('✅ Database seeded successfully with 8 students, admin, courses, problems, aptitude, and jobs!');
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
