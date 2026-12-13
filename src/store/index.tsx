import {createContext,useContext,useEffect,useState,ReactNode} from 'react';
import * as db from '../data/service';
import type {Application} from '../types';
function useSaved<V>(key:string,init:V){
  const [v,set]=useState<V>(()=>{try{return JSON.parse(localStorage.getItem(key)!)??init}catch{return init}});
  useEffect(()=>localStorage.setItem(key,JSON.stringify(v)),[key,v]);
  return [v,set] as const;
}
function useStoreValue(){
  const [student,setStudent]=useSaved('student',db.students[0]);
  const [skills,setSkills]=useSaved('skills',db.studentSkills);
  const [apps,setApps]=useSaved('apps',db.applications);
  const [notes,setNotes]=useSaved('notes',db.notifications);
  const [dark,setDark]=useSaved('dark',false);
  const [alerts,setAlerts]=useSaved('alerts',true);
  const [prefs,setPrefs]=useSaved('prefs',{solid:false,calm:false,size:18});
  const [session,setSession]=useSaved('session',null as {role:'student'|'officer';id:string}|null);
  const mine=apps.filter(a=>a.USN===student.USN);
  const apply=(Drive_id:number)=>setApps(p=>p.some(a=>a.Drive_id===Drive_id&&a.USN===student.USN)?p:[...p,{App_id:Math.max(...p.map(a=>a.App_id))+1,App_Date:'2026-12-10',Status:'Applied',USN:student.USN,Drive_id} as Application]);
  return {student,setStudent,skills,setSkills,apps,setApps,mine,apply,notes,setNotes,dark,setDark,alerts,setAlerts,session,setSession,prefs,setPrefs};
}
const Ctx=createContext<ReturnType<typeof useStoreValue>>(null!);
export const useStore=()=>useContext(Ctx);
export const Provider=({children}:{children:ReactNode})=><Ctx.Provider value={useStoreValue()}>{children}</Ctx.Provider>;