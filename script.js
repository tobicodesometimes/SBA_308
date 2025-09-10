// The provided course information.
const CourseInfo = {
  id: 451,
  name: "Introduction to JavaScript",
};

// The provided assignment group.
const AssignmentGroup = {
  id: 12345,
  name: "Fundamentals of JavaScript",
  course_id: 451,
  group_weight: 25,
  assignments: [
    {
      id: 1,
      name: "Declare a Variable",
      due_at: "2023-01-25",
      points_possible: 50,
    },
    {
      id: 2,
      name: "Write a Function",
      due_at: "2023-02-27",
      points_possible: 150,
    },
    {
      id: 3,
      name: "Code the World",
      due_at: "3156-11-15",
      points_possible: 500,
    },
  ],
};

// The provided learner submission data.
const LearnerSubmissions = [
  {
    learner_id: 125,
    assignment_id: 1,
    submission: {
      submitted_at: "2023-01-25",
      score: 47,
    },
  },
  {
    learner_id: 125,
    assignment_id: 2,
    submission: {
      submitted_at: "2023-02-12",
      score: 150,
    },
  },
  {
    learner_id: 125,
    assignment_id: 3,
    submission: {
      submitted_at: "2023-01-25",
      score: 400,
    },
  },
  {
    learner_id: 132,
    assignment_id: 1,
    submission: {
      submitted_at: "2023-01-24",
      score: 39,
    },
  },
  {
    learner_id: 132,
    assignment_id: 2,
    submission: {
      submitted_at: "2023-03-07",
      score: 140,
    },
  },
];

function getLearnerData(course, ag, submissions) {
  // course = the course info object
  // ag = the AssignmentGroup object that contains assignments (ids, due dates, points).
  // submissions = the LearnerSubmissions array (who submitted what, when, and the score).

  const now = new Date(); // the current date/time (new Date()), used to decide if an assignment is past due. 

  // loops through acceptable assignments (due date passed)
  const acceptable = {};
  for (let i = 0; i < ag.assignments.length; i++) {
    const ass = ag.assignments[i];
    if (new Date(ass.due_at) <= now) acceptable[ass.id] = ass;
  }

  // Collect learner stats per student submission.
  const perLearner = {};
  for (let i = 0; i < submissions.length; i++) {
    const rec = submissions[i]; // rec is short for record, the current submission record looping through submissions
    const ass = acceptable[rec.assignment_id]; // ass is short for the current assignment looping through "ag.assignments"
    if (!ass) continue; // if "ass" is false continue skips the rest of the loop body and moves to the next submission if no acceptable assignment is found. 

    const pastDue =
      new Date(rec.submission.submitted_at) > new Date(ass.due_at); // equals true if submission time is after assignment's due_date
    const fine = pastDue ? ass.points_possible * 0.1 : 0; // 10% penalty for lateness: a fine or deduction if you will
    const altered = rec.submission.score - fine; // new score after 10% penalty 
    const rate = altered / ass.points_possible; // normalized score for the assignment: altered / points_possible

    const id = rec.learner_id; // grabs the current learner's submission id
    if (!perLearner[id]) perLearner[id] = { id: id, num: 0, den: 0 }; // if we haven’t seen this student yet, create a record for them with running totals set to 0.
    perLearner[id][ass.id] = rate; // saves this learner’s score ratio for this specific assignmnent using the assignenmnt id as a prop name
    perLearner[id].num += altered; // num (numerator) adds adjusted points across that learner’s acceptable submissions.
    perLearner[id].den += ass.points_possible; // (denominator) adds possible points across those assignments.
  }

  // Shaping the final result
  const result = []; // Empty array to hold final grade objects after calculations and iterating. 
  for (const key in perLearner) { // loops over each student stored in perLearner (each 'key' is a learner’s id).
    const entry = perLearner[key]; // the learner's entry while building the output
    const output = { id: entry.id }; // the final per-learner object you push to result. 
    // Includes only rates we calculated. Inner for loop goes through every assignment and if the assignment
    //  is acceptable and the student has a ratio for it copy the ratio to output [ass.id].
    for (let i = 0; i < ag.assignments.length; i++) {
      const ass = ag.assignments[i];
      if (acceptable[ass.id] != null && entry[ass.id] != null) // safety check: if the assignment is acceptable and the learner has a computed ratio for it only then do we copy it to output.  
        output[ass.id] = entry[ass.id];
    }
    output.avg = entry.num / entry.den; // calculates the student’s overall average (total adjusted points / total possible points).
    result.push(output); // push final output to const results array
  }
  return result;
}

const result = getLearnerData(CourseInfo, AssignmentGroup, LearnerSubmissions);
console.log(result);

// function getLearnerData(course, ag, submissions) {
//   // here, we would process this data to achieve the desired result.
//   const result = [
//     {
//       id: 125
//       avg: 0.985, // (47 + 150) / (50 + 150)
//       1: 0.94, // 47 / 50
//       2: 1.0 // 150 / 150
//     },
//     {
//       id: 132,
//       avg: 0.82, // (39 + 125) / (50 + 150)
//       1: 0.78, // 39 / 50
//       2: 0.833 // late: (140 - 15) / 150
//     }
//   ];

//   return result;
// }

// const result = getLearnerData(CourseInfo, AssignmentGroup, LearnerSubmissions);

// console.log(result);
