import rateLimit from "express-rate-limit";
import {Project,Chapter,Scene} from "../models.js";
import {ExportError,filename,organize,MAX_BYTES,MAX_CHAPTERS,MAX_SCENES} from "./manuscript.js";
import {renderManuscript} from "./renderer.js";
export const pdfLimit=rateLimit({windowMs:60000,limit:5,handler:(_req,res)=>res.status(429).json({error:{code:"EXPORT_RATE_LIMIT",message:"Too many export requests."}})});
let active=0;
export async function exportPdf(req,res){
 if(active>=2)return res.status(429).json({error:{code:"EXPORT_BUSY",message:"Export service busy."}});
 active++;
 try{
 const projectId=req.project.id;
 const project=await Project.findOne({_id:projectId,ownerId:req.userId,deletedAt:null}).select("title authorName").lean();
 if(!project)throw new ExportError(404,"PROJECT_NOT_FOUND","Project not found.");
 const chapters=await Chapter.find({projectId}).select("title order").limit(MAX_CHAPTERS+1).lean();
 const scenes=[];let bytes=0;const cursor=Scene.find({projectId}).select("chapterId title order content").lean().cursor();
 try{for await(const scene of cursor){if(typeof scene.content!=="string")throw new ExportError(422,"UNSUPPORTED_CONTENT","Only plain text is supported.");bytes+=Buffer.byteLength(scene.content,"utf8");if(bytes>MAX_BYTES||scenes.length>=MAX_SCENES)throw new ExportError(413,"EXPORT_TOO_LARGE","Manuscript exceeds export limits.");scenes.push(scene)}}finally{await cursor.close()}
 const pdf=await renderManuscript(organize(project,chapters,scenes));
 if(!await Project.exists({_id:projectId,ownerId:req.userId,deletedAt:null}))throw new ExportError(404,"PROJECT_NOT_FOUND","Project not found.");
 if(!res.destroyed)res.set("Cache-Control","private, no-store").attachment(filename(project.title)).type("application/pdf").send(pdf);
 }catch(e){if(res.headersSent)throw e;if(res.destroyed)return;if(e instanceof ExportError)return res.status(e.status).json({error:{code:e.code,message:e.message}});console.error("StoryForge PDF export failed");res.status(500).json({error:{code:"PDF_EXPORT_FAILED",message:"Unable to generate PDF."}})}finally{active--}
}
