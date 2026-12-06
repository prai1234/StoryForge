import {Buffer} from "node:buffer";
function fail(status,message){throw Object.assign(new Error(message),{status})}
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
