import express,{Router} from "express";
import rateLimit from "express-rate-limit";
import {z} from "zod";
import {createHash} from "node:crypto";
import {ReferenceDocument,Note,Project} from "../models.js";
import {fail,id} from "../security.js";
import {extract,validateUpload} from "./extract.js";
export const documentRoutes=Router({mergeParams:true});
const send=(res,data,status=200)=>res.status(status).json({data});
const scope=req=>({projectId:req.project.id});
async function find(req){const d=await ReferenceDocument.findOne({...scope(req),_id:id.parse(req.params.documentId)});if(!d)fail(404,"Document not found");return d}
documentRoutes.get("/",async(req,res)=>send(res,await ReferenceDocument.find(scope(req)).select("-text").sort({createdAt:-1}).limit(100)));
documentRoutes.post("/",(req,res,next)=>{if(process.env.DOCUMENT_UPLOAD_ENABLED!=="true")fail(503,"Document uploads disabled; configure scanner and worker first");next()},rateLimit({windowMs:3600000,limit:10}),express.raw({type:"application/octet-stream",limit:"20mb"}),async(req,res)=>{
 const {filename,format}=validateUpload(req.get("X-File-Name"),req.body);
 if(await ReferenceDocument.countDocuments(scope(req))>=100)fail(429,"Project document limit reached");
 const text=await extract(req.body,format);
 if(!await Project.exists({_id:req.project.id,ownerId:req.userId,deletedAt:null}))fail(404,"Project not found");
 const d=await ReferenceDocument.create({...scope(req),filename,format,size:req.body.length,text});send(res,{_id:d.id,filename,format,size:d.size,createdAt:d.createdAt},201);
});
documentRoutes.get("/:documentId",async(req,res)=>send(res,await find(req)));
documentRoutes.delete("/:documentId",async(req,res)=>{const d=await find(req);await d.deleteOne();res.sendStatus(204)});
documentRoutes.post("/:documentId/notes",async(req,res)=>{
 const d=await find(req);
 const b=z.object({importId:z.string().uuid(),title:z.string().trim().min(1).max(150),category:z.string().max(100),content:z.string().trim().min(1).max(100000),isCanon:z.boolean()}).strict().parse(req.body);
 const digest=createHash("sha256").update(JSON.stringify({...b,sourceDocumentId:d.id})).digest("hex");
 const filter={...scope(req),importId:b.importId};
 try{const n=await Note.findOneAndUpdate(filter,{$setOnInsert:{...b,...scope(req),sourceDocumentId:d._id,importDigest:digest}},{upsert:true,new:true,setDefaultsOnInsert:true,runValidators:true});if(n.importDigest!==digest)fail(409,"Import identifier already used");send(res,n,201)}catch(e){if(e.code!==11000)throw e;const n=await Note.findOne(filter);if(!n||n.importDigest!==digest)fail(409,"Import identifier already used");send(res,n)}
});
