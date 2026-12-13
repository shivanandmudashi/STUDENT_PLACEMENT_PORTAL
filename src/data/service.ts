// Swap these bodies for Flask API calls later.
import * as m from "./mock";
export const getCompany = (id: number) =>
  m.companies.find((c) => c.Comp_id === id)!;
export const getJob = (id: number) =>
  m.jobOffers.find((j) => j.Drive_id === id)!;
export const getDept = (id: number) =>
  m.departments.find((d) => d.Dept_id === id)!;
export const getRounds = (id: number) =>
  m.driveRounds.filter((r) => r.Drive_id === id);
export * from "./mock";
for (const k of ["companies", "jobOffers"] as const) {
  try {
    const s = JSON.parse(localStorage.getItem(k)!);
    if (s) m[k].splice(0, Infinity, ...s);
  } catch {
    /* keep sample data */
  }
}
export function save(k: "companies" | "jobOffers", row: any) {
  const id = k === "companies" ? "Comp_id" : "Drive_id";
  const list: any[] = m[k];
  const i = list.findIndex((x) => x[id] === row[id]);
  if (i >= 0) list[i] = row;
  else list.push({ ...row, [id]: Math.max(0, ...list.map((x) => x[id])) + 1 });
  localStorage.setItem(k, JSON.stringify(list));
}
for(const k of ['driveRounds','evaluations'] as const){
  try{const s=JSON.parse(localStorage.getItem(k)!);if(s)m[k].splice(0,Infinity,...s)}catch{/* keep sample data */}
}
export function upsert(k:'driveRounds'|'evaluations',row:any,keys:string[]){
  const list:any[]=m[k];
  const i=list.findIndex(x=>keys.every(key=>x[key]===row[key]));
  if(i>=0)list[i]=row;else list.push(row);
  localStorage.setItem(k,JSON.stringify(list));
}
for(const k of ['offers','offerLinks','students'] as const){
  try{const s=JSON.parse(localStorage.getItem(k)!);if(s)m[k].splice(0,Infinity,...s)}catch{/* keep sample data */}
}
export const getOffersFor=(appIds:number[])=>m.offers.filter(o=>appIds.includes(m.offerLinks.find(l=>l.Offer_ID===o.Offer_ID)?.App_id??-1));
export const saveList=(k:'offers'|'offerLinks'|'students')=>localStorage.setItem(k,JSON.stringify(m[k]));