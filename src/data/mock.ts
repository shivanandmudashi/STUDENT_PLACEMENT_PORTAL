import type * as T from "../types";
const day = (n: number) =>
  new Date(Date.UTC(2026, 11, 10 + n)).toISOString().slice(0, 10);
export const departments: T.Department[] = [
  "Computer Science and Engineering",
  "Information Science",
  "Electronics and Communication",
  "Electrical",
  "Mechanical",
  "Civil",
  "AI and Machine Learning",
  "Biotechnology",
].map((Dept_name, i) => ({ Dept_id: i + 1, Dept_name, HOD: `HOD ${i + 1}` }));
export const students: T.Student[] = Array.from({ length: 20 }, (_, i) => ({
  USN: `2BL24CS${String(i + 1).padStart(3, "0")}`,
  Name: i ? `Student ${i + 1}` : "Shivanand",
  Email: i ? `student${i + 1}@example.edu` : "shivanand@example.edu",
  Phone: `90000000${String(i).padStart(2, "0")}`,
  DOB: "2006-05-14",
  CGPA: i ? 6 + (i % 8) * 0.4 : 8.2,
  Backlog: i ? i % 3 : 0,
  Dept_id: i ? (i % 8) + 1 : 1,
}));
export const studentSkills: T.StudentSkill[] = [
  "C",
  "Python",
  "SQL",
  "React",
  "Data Structures",
].map((Skill) => ({ USN: students[0].USN, Skill }));
export const companies: T.Company[] = [
  "Nimbus Labs",
  "Vertex Systems",
  "BlueOrbit",
  "Kaveri Tech",
  "FinEdge",
  "MediCore",
  "AutoDrive Works",
  "GreenGrid",
  "DataForge",
  "CloudNest",
].map((n, i) => ({
  Comp_id: i + 1,
  Comp_Name: n,
  Industry: [
    "Software",
    "IT Services",
    "Finance",
    "Healthcare",
    "Manufacturing",
  ][i % 5],
  Location: ["Bengaluru", "Pune", "Hyderabad", "Chennai"][i % 4],
  HR_Email: `hr${i + 1}@example.com`,
}));
export const jobOffers: T.JobOffer[] = Array.from({ length: 15 }, (_, i) => ({
  Drive_id: 101 + i,
  Drive_Date: day((i - 5) * 6),
  Job_Role: [
    "Software Developer",
    "Data Analyst",
    "QA Engineer",
    "Frontend Engineer",
    "Cloud Associate",
  ][i % 5],
  Min_CGPA: [7, 7.5, 6.5, 8, 8.5][(i * 2) % 5],
  Max_Backlog: i % 3 === 0 ? 1 : 0,
  Comp_id: (i % 10) + 1,
}));
const statuses: T.Status[] = [
  "Selected",
  "Rejected",
  "Shortlisted",
  "Under Review",
  "Applied",
];
export const applications: T.Application[] = Array.from(
  { length: 20 },
  (_, i) => ({
    App_id: 1001 + i,
    App_Date: day(-45 + i * 2),
    Status: statuses[i % 5],
    USN: students[i < 5 ? 0 : i - 4].USN,
    Drive_id: 101 + (i < 5 ? [0, 1, 6, 7, 8][i] : i % 15),
  }),
);
export const driveRounds: T.DriveRound[] = jobOffers.flatMap((j) =>
  ["Aptitude Test", "Coding Round", "Technical Interview", "HR Interview"].map(
    (Round_Type, i) => ({
      Drive_id: j.Drive_id,
      Round_No: i + 1,
      Round_Type,
      Round_Date: new Date(Date.parse(j.Drive_Date) + i * 864e5)
        .toISOString()
        .slice(0, 10),
    }),
  ),
);
const results: Record<number, T.Evaluation["Result"][]> = {
  1001: ["Passed", "Passed", "Passed", "Passed"],
  1002: ["Passed", "Failed"],
  1003: ["Passed", "Pending"],
};
export const evaluations: T.Evaluation[] = applications.flatMap((a) =>
  (results[a.App_id] ?? []).map((Result, i) => ({
    App_id: a.App_id,
    Drive_id: a.Drive_id,
    Round_No: i + 1,
    Result,
  })),
);
export const offers: T.Offer[] = [
  {
    Offer_ID: 501,
    Offer_LPA: 8.5,
    Offer_Date: day(-20),
    Acceptance: "Accepted",
  },
  { Offer_ID: 502, Offer_LPA: 7.2, Offer_Date: day(-8), Acceptance: "Pending" },
];
export const notifications = [
  "New job: CloudNest is hiring",
  "Application 1003 was shortlisted",
  "Eligibility updated for new drives",
  "Drive reminder: check upcoming dates",
  "Interview scheduled for Drive 107",
  "Evaluation result published",
  "Offer 502 is awaiting your response",
].map((text, i) => ({
  id: i + 1,
  text,
  time: day(-i) + " 10:00",
  read: i > 3,
}));
applications[4].Status = "Selected";
export const offerLinks: T.OfferLink[] = [
  { Offer_ID: 501, App_id: 1001 },
  { Offer_ID: 502, App_id: 1005 },
];
export const officers: T.PlacementOfficer[] = [
  {
    Officer_ID: 1,
    Name: "Dr. Meera Rao",
    Phone: "9800000001",
    Email: "officer@example.edu",
  },
];
