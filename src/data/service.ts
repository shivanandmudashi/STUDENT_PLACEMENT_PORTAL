// Swap these bodies for Flask API calls later.
import * as m from './mock';
export const getCompany=(id:number)=>m.companies.find(c=>c.Comp_id===id)!;
export const getJob=(id:number)=>m.jobOffers.find(j=>j.Drive_id===id)!;
export const getDept=(id:number)=>m.departments.find(d=>d.Dept_id===id)!;
export const getRounds=(id:number)=>m.driveRounds.filter(r=>r.Drive_id===id);
export * from './mock';