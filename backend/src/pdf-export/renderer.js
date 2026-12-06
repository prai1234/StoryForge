import PDFDocument from "pdfkit";
import {ExportError,paragraphs} from "./manuscript.js";
export async function renderManuscript(manuscript){
 const regular=process.env.PDF_FONT_REGULAR,bold=process.env.PDF_FONT_BOLD;
 if(Boolean(regular)!==Boolean(bold))throw new ExportError(503,"PDF_FONT_CONFIGURATION","PDF font configuration incomplete.");
 const normal=regular||"Times-Roman",strong=bold||"Times-Bold";
 const doc=new PDFDocument({size:"LETTER",margin:72,bufferPages:true,autoFirstPage:false,info:{Title:manuscript.title,Author:manuscript.author,Creator:"StoryForge"}});
 const chunks=[];let size=0;
 const output=new Promise((resolve,reject)=>{doc.on("data",chunk=>{size+=chunk.length;if(size>20000000){doc.destroy(new ExportError(413,"PDF_TOO_LARGE","PDF exceeds size limit."));return}chunks.push(chunk)});doc.once("error",reject);doc.once("end",()=>resolve(Buffer.concat(chunks)))});
 try{
 doc.addPage();doc.font(strong).fontSize(30).text(manuscript.title,72,260,{align:"center",width:468});
 if(manuscript.author)doc.moveDown().font(normal).fontSize(16).text("by "+manuscript.author,{align:"center"});
 doc.moveDown().font(normal).fontSize(12).text("Manuscript",{align:"center"});
 for(const [index,chapter] of manuscript.chapters.entries()){
  doc.addPage();doc.font(normal).fontSize(12).text("CHAPTER "+(index+1),{align:"center"});doc.moveDown().font(strong).fontSize(20).text(chapter.title,{align:"center"}).moveDown();
  for(const [i,scene] of chapter.scenes.entries()){
   if(doc.y>doc.page.height-150)doc.addPage();
   if(i)doc.font(normal).fontSize(12).text("* * *",{align:"center"}).moveDown();
   doc.font(strong).fontSize(13).text(scene.title).moveDown(0.6);doc.font(normal).fontSize(12);
   for(const p of paragraphs(scene.content)){if(!p.trim()){doc.moveDown(0.5);continue}doc.text(p,{lineGap:5,paragraphGap:6})}doc.moveDown();
  }
 }
 const range=doc.bufferedPageRange();for(let i=1;i<range.count;i++){doc.switchToPage(range.start+i);const old=doc.page.margins.bottom;doc.page.margins.bottom=0;doc.font(normal).fontSize(10).text(String(i),72,doc.page.height-42,{width:468,align:"center",lineBreak:false});doc.page.margins.bottom=old}
 doc.end();
 }catch(e){doc.destroy(e)}
 return output;
}
