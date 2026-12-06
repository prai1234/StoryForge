import {Router} from "express";
import {z} from "zod";
import {createHash} from "node:crypto";
import {Project,Chapter,Scene,Character,Location,Note,Revision,Analysis} from "./models.js";
import {authenticate,fail,id} from "./security.js";
import {wordCount} from "./content.js";
import {getDashboard} from "./dashboard.js";
import {exportPdf,pdfLimit} from "./pdf-export/controller.js";
import {exportManuscript,continuity,history,reviewIssue} from "./integrations.js";
import {documentRoutes} from "./documents/routes.js";
export const api=Router();
const title=z.string().trim().min(1).max(150);
const text=(n=20000)=>z.string().max(n);
const projectInput=z.object({title,description:text(5000).optional(),wordCountGoal:z.number().int().min(1).max(10000000).nullable().optional()}).strict();
const schemas={
 characters:z.object({name:title,age:z.number().nonnegative().max(1e9).nullable().optional(),appearance:z.object({eyeColor:text(100).optional(),hairColor:text(100).optional(),height:text(100).optional(),description:text().optional()}).strict().optional(),personality:text().optional(),relationships:text().optional(),relationshipLinks:z.array(z.object({characterId:id,type:z.string().trim().min(1).max(100)}).strict()).max(100).optional(),notes:text().optional()}).strict(),
 locations:z.object({name:title,region:text(200).optional(),description:text().optional(),culture:text().optional(),notes:text().optional()}).strict(),
 notes:z.object({title,category:text(100).optional(),content:text(100000).optional(),isCanon:z.boolean().optional()}).strict()
};
const models={characters:Character,locations:Location,notes:Note};
async function validateRelationships(projectId,links,self){if(!links)return;const ids=links.map(l=>l.characterId.toLowerCase());if(ids.includes(String(self))||new Set(ids).size!==ids.length||await Character.countDocuments({projectId,_id:{$in:ids}})!==ids.length)fail(422,"Invalid character relationships");}
const send=(res,data,status=200)=>res.status(status).json({data});
const found=x=>x||fail(404,"Resource not found");
api.get("/health",(_req,res)=>send(res,{status:"healthy"}));
api.use(authenticate);
api.get("/dashboard",getDashboard);
api.get("/projects",async(req,res)=>send(res,await Project.find({ownerId:req.userId,deletedAt:null}).sort({updatedAt:-1}).limit(100)));
api.post("/projects",async(req,res)=>send(res,await Project.create({...projectInput.parse(req.body),ownerId:req.userId}),201));
api.use("/projects/:projectId",async(req,res,next)=>{req.project=found(await Project.findOne({_id:id.parse(req.params.projectId),ownerId:req.userId,deletedAt:null}));next();});
api.use("/projects/:projectId/documents",documentRoutes);
api.get("/projects/:projectId",(req,res)=>send(res,req.project));
api.patch("/projects/:projectId",async(req,res)=>send(res,found(await Project.findOneAndUpdate({_id:req.project.id,ownerId:req.userId,deletedAt:null},{$set:projectInput.partial().parse(req.body)},{new:true,runValidators:true}))));
api.delete("/projects/:projectId",async(req,res)=>{await Project.updateOne({_id:req.project.id,ownerId:req.userId},{$set:{deletedAt:new Date()}});res.sendStatus(204);});
for(const [resource,Model] of Object.entries(models)){
 const base="/projects/:projectId/"+resource;const schema=schemas[resource];
 api.get(base,async(req,res)=>send(res,await Model.find({projectId:req.project.id}).sort({createdAt:-1}).limit(500)));
 api.post(base,async(req,res)=>{const data=schema.parse(req.body);if(resource==="characters")await validateRelationships(req.project.id,data.relationshipLinks);send(res,await Model.create({...data,projectId:req.project.id}),201)});
 api.get(base+"/:entityId",async(req,res)=>send(res,found(await Model.findOne({_id:id.parse(req.params.entityId),projectId:req.project.id}))));
 api.patch(base+"/:entityId",async(req,res)=>{
 const b=schema.partial().extend({expectedVersion:z.number().int().positive()}).strict().parse(req.body);const {expectedVersion,...data}=b;
 const filter={_id:id.parse(req.params.entityId),projectId:req.project.id};found(await Model.exists(filter));if(resource==="characters")await validateRelationships(req.project.id,data.relationshipLinks,filter._id.toLowerCase());
 const updated=await Model.findOneAndUpdate({...filter,version:expectedVersion},{$set:data,$inc:{version:1}},{new:true,runValidators:true});if(!updated)fail(409,"Profile changed; reload before saving");send(res,updated);
 });
 api.delete(base+"/:entityId",async(req,res)=>{
 const entityId=id.parse(req.params.entityId);found(await Model.findOneAndDelete({_id:entityId,projectId:req.project.id}));
 if(resource==="characters")await Character.updateMany({projectId:req.project.id,"relationshipLinks.characterId":entityId},{$pull:{relationshipLinks:{characterId:entityId}},$inc:{version:1}});
 const field={characters:"linkedCharacterIds",locations:"linkedLocationIds",notes:"linkedNoteIds"}[resource];
 await Scene.updateMany({projectId:req.project.id,[field]:entityId},{$pull:{[field]:entityId},$inc:{referenceVersion:1}});res.sendStatus(204);
 });
}
const chapters="/projects/:projectId/chapters";
api.get(chapters,async(req,res)=>send(res,await Chapter.find({projectId:req.project.id}).sort({order:1,_id:1}).limit(100)));
api.post(chapters,async(req,res)=>{const b=z.object({title}).strict().parse(req.body);const last=await Chapter.findOne({projectId:req.project.id}).sort({order:-1});send(res,await Chapter.create({...b,projectId:req.project.id,order:(last?.order??-1)+1}),201);});
api.patch(chapters+"/:chapterId",async(req,res)=>send(res,found(await Chapter.findOneAndUpdate({_id:id.parse(req.params.chapterId),projectId:req.project.id},{$set:z.object({title}).strict().parse(req.body)},{new:true,runValidators:true}))));
api.delete(chapters+"/:chapterId",async(req,res)=>{const chapterId=id.parse(req.params.chapterId);const filter={projectId:req.project.id,chapterId};found(await Chapter.findOneAndDelete({_id:chapterId,projectId:req.project.id}));const scenes=await Scene.find(filter).select("_id");await Revision.deleteMany({projectId:req.project.id,sceneId:{$in:scenes.map(s=>s._id)}});await Analysis.deleteMany({projectId:req.project.id,sceneId:{$in:scenes.map(s=>s._id)}});await Scene.deleteMany(filter);res.sendStatus(204);});
api.get(chapters+"/:chapterId/scenes",async(req,res)=>{const chapterId=id.parse(req.params.chapterId);found(await Chapter.exists({_id:chapterId,projectId:req.project.id}));send(res,await Scene.find({chapterId,projectId:req.project.id}).select("-content").sort({order:1,_id:1}).limit(500));});
api.post(chapters+"/:chapterId/scenes",async(req,res)=>{const chapterId=id.parse(req.params.chapterId);found(await Chapter.exists({_id:chapterId,projectId:req.project.id}));const b=z.object({title}).strict().parse(req.body);const last=await Scene.findOne({chapterId,projectId:req.project.id}).sort({order:-1});send(res,await Scene.create({...b,chapterId,projectId:req.project.id,order:(last?.order??-1)+1}),201);});
const scene="/projects/:projectId/scenes/:sceneId";
const filter=req=>({_id:id.parse(req.params.sceneId),projectId:req.project.id});
api.get(scene,async(req,res)=>send(res,found(await Scene.findOne(filter(req)))));
api.patch(scene,async(req,res)=>send(res,found(await Scene.findOneAndUpdate(filter(req),{$set:z.object({title}).strict().parse(req.body)},{new:true,runValidators:true}))));
api.delete(scene,async(req,res)=>{const s=found(await Scene.findOneAndDelete(filter(req)));await Revision.deleteMany({projectId:req.project.id,sceneId:s._id});await Analysis.deleteMany({projectId:req.project.id,sceneId:s._id});res.sendStatus(204);});
api.put(scene+"/content",async(req,res)=>{
 const b=z.object({content:text(500000),expectedContentVersion:z.number().int().positive(),operationId:z.string().uuid()}).strict().parse(req.body);
 const f=filter(req),old=found(await Scene.findOne(f));const digest=createHash("sha256").update(b.content).digest("hex");
 if(old.lastOperationId===b.operationId){if(old.lastOperationDigest!==digest)fail(409,"Operation ID already used");return send(res,old);}
 if(old.contentVersion!==b.expectedContentVersion)fail(409,"Newer saved version exists");
 const saved=await Scene.findOneAndUpdate({...f,contentVersion:b.expectedContentVersion},{$set:{content:b.content,wordCount:wordCount(b.content),lastOperationId:b.operationId,lastOperationDigest:digest},$inc:{contentVersion:1}},{new:true,runValidators:true});
 if(!saved)fail(409,"Newer saved version exists");send(res,saved);
});
api.get(scene+"/revisions",async(req,res)=>{const s=found(await Scene.findOne(filter(req)));send(res,await Revision.find({projectId:req.project.id,sceneId:s.id}).sort({createdAt:-1}).limit(30));});
api.post(scene+"/revisions",async(req,res)=>{const s=found(await Scene.findOne(filter(req)));send(res,await Revision.create({projectId:req.project.id,sceneId:s.id,content:s.content,contentVersion:s.contentVersion}),201);});
api.put(scene+"/references",async(req,res)=>{
 const b=z.object({expectedReferenceVersion:z.number().int().positive(),linkedCharacterIds:z.array(id).max(100),linkedLocationIds:z.array(id).max(100),linkedNoteIds:z.array(id).max(100)}).strict().parse(req.body);
 const {expectedReferenceVersion,...links}=b;const f=filter(req);found(await Scene.exists(f));
 for(const [field,Model] of [["linkedCharacterIds",Character],["linkedLocationIds",Location],["linkedNoteIds",Note]]){const ids=links[field];if(new Set(ids).size!==ids.length||await Model.countDocuments({_id:{$in:ids},projectId:req.project.id})!==ids.length)fail(422,"Invalid references");}
 const s=await Scene.findOneAndUpdate({...f,referenceVersion:expectedReferenceVersion},{$set:links,$inc:{referenceVersion:1}},{new:true});if(!s)fail(409,"References changed");send(res,s);
});
api.get("/projects/:projectId/export/pdf",pdfLimit,exportPdf);
api.get("/projects/:projectId/export",(req,res,next)=>req.query.format==="pdf"?pdfLimit(req,res,()=>exportPdf(req,res).catch(next)):exportManuscript(req,res,next));
api.post(scene+"/continuity",continuity);
api.get(scene+"/continuity",history);
api.patch(scene+"/continuity/:analysisId/issues/:issueId",reviewIssue);
