import type {Student,JobOffer} from '../types';
export function checkEligibility(s:Student,j:JobOffer){
  const cgpa=s.CGPA>=j.Min_CGPA, backlog=s.Backlog<=j.Max_Backlog;
  return {cgpa,backlog,eligible:cgpa&&backlog};
}
export const fmt=(d:string)=>new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
export const today='2026-12-10';