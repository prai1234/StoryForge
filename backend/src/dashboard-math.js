export function summarize(projects,groups){
 const maps=groups.map(rows=>new Map(rows.map(row=>[String(row._id),row])));
 const entries=projects.map(p=>{
  const [chapter,scene,character,location,note]=maps.map(m=>m.get(String(p._id))||{});
  return {...p,chapterCount:chapter.count??0,sceneCount:scene.count??0,characterCount:character.count??0,locationCount:location.count??0,wordCount:scene.words??0,lastEditedAt:new Date(Math.max(+new Date(p.updatedAt),...[chapter,scene,character,location,note].map(r=>+new Date(r.lastEditedAt??0))))};
 }).sort((a,b)=>b.lastEditedAt-a.lastEditedAt||String(a._id).localeCompare(String(b._id)));
 const statistics=entries.reduce((s,p)=>({"Projects":s.Projects+1,"Words":s.Words+p.wordCount,"Chapters":s.Chapters+p.chapterCount,"Scenes":s.Scenes+p.sceneCount,"Characters":s.Characters+p.characterCount,"Locations":s.Locations+p.locationCount}),{Projects:0,Words:0,Chapters:0,Scenes:0,Characters:0,Locations:0});
 return {statistics,projects:entries.slice(0,100)};
}
