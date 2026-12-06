export class ExportError extends Error {
 constructor(status,code,message){super(message);this.status=status;this.code=code}
}
export const MAX_BYTES=2000000,MAX_SCENES=1000,MAX_CHAPTERS=200;
export function filename(title){return (String(title).normalize("NFKD").replace(/[^a-zA-Z0-9 _-]/g,"").trim().replace(/\s+/g,"-").slice(0,90)||"manuscript")+".pdf"}
export function organize(project,chapters,scenes){
 if(chapters.length>MAX_CHAPTERS||scenes.length>MAX_SCENES)throw new ExportError(413,"EXPORT_TOO_LARGE","Manuscript exceeds export limits.");
 const compare=(a,b)=>a.order-b.order||String(a._id).localeCompare(String(b._id));
 const ordered=[...chapters].sort(compare).map(c=>({...c,scenes:[]})),map=new Map(ordered.map(c=>[String(c._id),c]));let bytes=0;
 for(const s of [...scenes].sort(compare)){
  if(typeof s.content!=="string")throw new ExportError(422,"UNSUPPORTED_CONTENT","Only plain text is supported.");
  bytes+=Buffer.byteLength(s.content,"utf8");if(bytes>MAX_BYTES)throw new ExportError(413,"EXPORT_TOO_LARGE","Manuscript exceeds export limits.");
  const c=map.get(String(s.chapterId));if(!c)throw new ExportError(409,"MANUSCRIPT_CHANGED","Manuscript structure changed. Retry export.");c.scenes.push(s);
 }
 if(!scenes.some(s=>s.content.trim()))throw new ExportError(422,"EMPTY_MANUSCRIPT","Write at least one scene before exporting.");
 return {title:project.title,author:project.authorName||"",chapters:ordered};
}
export const paragraphs=text=>text.replace(/\r\n?/g,"\n").split("\n");
