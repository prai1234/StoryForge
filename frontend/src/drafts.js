import {openDB} from "idb";
let db;
const storage=()=>db??=openDB("storyforge-drafts",1,{upgrade(d){d.createObjectStore("drafts")}});
export const readDraft=async k=>(await storage()).get("drafts",k);
export const writeDraft=async(k,v)=>(await storage()).put("drafts",v,k);
export const clearDraft=async k=>(await storage()).delete("drafts",k);
