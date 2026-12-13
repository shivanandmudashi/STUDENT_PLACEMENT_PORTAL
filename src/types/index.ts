export interface Department{Dept_id:number;Dept_name:string;HOD:string}
export interface Student{USN:string;Name:string;Email:string;Phone:string;DOB:string;CGPA:number;Backlog:number;Dept_id:number}
export interface StudentSkill{USN:string;Skill:string}
export interface Company{Comp_id:number;Comp_Name:string;Industry:string;Location:string;HR_Email:string}
export interface JobOffer{Drive_id:number;Drive_Date:string;Job_Role:string;Min_CGPA:number;Max_Backlog:number;Comp_id:number}
export interface PlacementOfficer{Officer_ID:number;Name:string;Phone:string;Email:string}
export type Status='Applied'|'Under Review'|'Shortlisted'|'Rejected'|'Selected';
export interface Application{App_id:number;App_Date:string;Status:Status;USN:string;Drive_id:number}
export interface DriveRound{Drive_id:number;Round_No:number;Round_Type:string;Round_Date:string}
export interface Evaluation{App_id:number;Drive_id:number;Round_No:number;Result:'Pending'|'Passed'|'Failed'}
/** In the ER diagram only; not in the relational schema. */
export interface Offer{Offer_ID:number;Offer_LPA:number;Offer_Date:string;Acceptance:'Accepted'|'Pending'|'Declined'}
/** Proposed link, NOT in your schema: which application an offer belongs to. */
export interface OfferLink{Offer_ID:number;App_id:number}