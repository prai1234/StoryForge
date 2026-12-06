import {mkdtemp,writeFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {execFile,spawn} from "node:child_process";
import {promisify} from "node:util";
import {randomUUID} from "node:crypto";
import {fail} from "../security.js";
const run=promisify(execFile);
let active=0;
function worker(args,bytes){return new Promise((resolve,reject)=>{const p=spawn("docker",args,{stdio:["pipe","pipe","ignore"]});let size=0,chunks=[];const timer=setTimeout(()=>{p.kill("SIGKILL");reject(Error("timeout"))},30000);p.on("error",e=>{clearTimeout(timer);reject(e)});p.stdout.on("data",c=>{size+=c.length;if(size>1048576){p.kill("SIGKILL");reject(Error("output limit"))}else chunks.push(c)});p.on("close",code=>{clearTimeout(timer);code===0?resolve({stdout:Buffer.concat(chunks).toString("utf8")}):reject(Error("worker failed"))});p.stdin.on("error",()=>{});p.stdin.end(bytes)})}
export function validateUpload(encoded,bytes){
 let filename;try{filename=decodeURIComponent(encoded||"")}catch{fail(400,"Invalid filename")}
 if(!filename||filename.length>255||/[/\\\u0000-\u001f]/.test(filename)||!Buffer.isBuffer(bytes)||!bytes.length)fail(400,"Invalid document");
 const format=filename.split(".").pop().toLowerCase();
 if(!["pdf","docx","txt"].includes(format))fail(415,"Unsupported document format");
 if(bytes.length>(format==="txt"?5:20)*1024*1024)fail(413,"Document too large");
 if(format==="pdf"&&bytes.subarray(0,5).toString()!=="%PDF-")fail(415,"Invalid PDF signature");
 if(format==="docx"&&bytes.subarray(0,4).toString("hex")!=="504b0304")fail(415,"Invalid DOCX signature");
 return {filename,format};
}
export async function extract(bytes,format){
 if(active>=2)fail(429,"Extraction busy");active++;
 let dir,container;
 try{
 dir=await mkdtemp(join(tmpdir(),"storyforge-"));const file=join(dir,"input");await writeFile(file,bytes,{mode:0o600});
 try{await run("clamscan",["--no-summary",file],{timeout:30000,maxBuffer:65536})}catch(e){if(e.code===1)fail(422,"Unsafe document");fail(503,"Malware scanner unavailable")}
 container="sf-extract-"+randomUUID();
 let result;try{result=await worker(["run","--rm","--name",container,"--network=none","--read-only","--cap-drop=ALL","--security-opt=no-new-privileges","--memory=256m","--cpus=1","--pids-limit=32","--user=65534:65534","--tmpfs","/tmp:rw,noexec,nosuid,size=16m","-i","storyforge-extractor:local",format],bytes)}catch(e){fail(422,"Extraction failed or worker unavailable")}
 const text=result.stdout.trim();if(!text)fail(422,"No extractable text; OCR may be required");return text;
 }finally{if(container)await run("docker",["rm","-f",container],{timeout:5000}).catch(()=>{});if(dir)await rm(dir,{recursive:true,force:true}).catch(()=>{});active--}
}
