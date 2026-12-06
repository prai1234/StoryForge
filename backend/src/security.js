import jwt from "jsonwebtoken";
import {randomBytes,createHash} from "node:crypto";
import argon2 from "argon2";
import {z} from "zod";
import {Router} from "express";
import rateLimit from "express-rate-limit";
import {User,Session} from "./models.js";
import {env,production} from "./config.js";
export class HttpError extends Error{constructor(status,message){super(message);this.status=status;}}
export const fail=(status,message)=>{throw new HttpError(status,message)};
export const id=z.string().regex(/^[a-f0-9]{24}$/i);
const hash=t=>createHash("sha256").update(t).digest("hex");
const cookie={httpOnly:true,secure:production,sameSite:"strict",path:"/api/v1/auth"};
const token=s=>jwt.sign({sid:String(s._id)},env.JWT_ACCESS_SECRET,{algorithm:"HS256",subject:String(s.userId),issuer:"storyforge",audience:"storyforge-web",expiresIn:"15m"});
export async function authenticate(req,res,next){
 let c;try{c=jwt.verify(req.headers.authorization?.replace(/^Bearer /,"")||"",env.JWT_ACCESS_SECRET,{algorithms:["HS256"],issuer:"storyforge",audience:"storyforge-web"});id.parse(c.sub);id.parse(c.sid);}catch{fail(401,"Sign in required");}
 if(!await Session.exists({_id:c.sid,userId:c.sub,revokedAt:null,expiresAt:{$gt:new Date()}})||!await User.exists({_id:c.sub}))fail(401,"Session expired");
 req.userId=c.sub;req.sessionId=c.sid;next();
}
const credentials=z.object({email:z.string().trim().toLowerCase().email().max(254),password:z.string().min(12).max(128)}).strict();
export const auth=Router();
auth.use(rateLimit({windowMs:60000,limit:30}));
auth.use((req,res,next)=>{if(req.method!=="GET"&&req.get("Origin")!==env.CLIENT_ORIGIN)fail(403,"Invalid request origin");next();});
auth.post("/register",async(req,res)=>{
 const b=credentials.extend({name:z.string().trim().min(1).max(150)}).strict().parse(req.body);
 const u=await User.create({name:b.name,email:b.email,passwordHash:await argon2.hash(b.password,{type:argon2.argon2id})});
 res.status(201).json({data:{id:u.id,name:u.name,email:u.email}});
});
auth.post("/login",async(req,res)=>{
 const b=credentials.parse(req.body);const u=await User.findOne({email:b.email}).select("+passwordHash");
 if(!u||!await argon2.verify(u.passwordHash,b.password))fail(401,"Invalid credentials");
 const raw=randomBytes(32).toString("base64url");
 const s=await Session.create({userId:u.id,tokenHash:hash(raw),expiresAt:new Date(Date.now()+604800000)});
 res.cookie("sf_refresh",raw,{...cookie,maxAge:604800000}).json({data:{accessToken:token(s),user:{id:u.id,name:u.name,email:u.email}}});
});
auth.post("/refresh",async(req,res)=>{
 const raw=req.cookies.sf_refresh;if(typeof raw!=="string")fail(401,"Session expired");
 const next=randomBytes(32).toString("base64url");
 const s=await Session.findOneAndUpdate({tokenHash:hash(raw),revokedAt:null,expiresAt:{$gt:new Date()}},{$set:{tokenHash:hash(next)}},{new:true});
 if(!s)fail(401,"Session expired");const u=await User.findById(s.userId);if(!u)fail(401,"Session expired");
 res.cookie("sf_refresh",next,{...cookie,maxAge:Math.max(0,s.expiresAt-Date.now())}).json({data:{accessToken:token(s),user:{id:u.id,name:u.name,email:u.email}}});
});
auth.post("/logout",async(req,res)=>{const raw=req.cookies.sf_refresh;if(typeof raw==="string")await Session.updateOne({tokenHash:hash(raw)},{$set:{revokedAt:new Date()}});res.clearCookie("sf_refresh",cookie).sendStatus(204);});
auth.get("/me",authenticate,async(req,res)=>{const u=await User.findById(req.userId);res.json({data:{id:u.id,name:u.name,email:u.email}});});
