import {Project,Chapter,Scene,Character,Location,Note} from "./models.js";
import {summarize} from "./dashboard-math.js";
async function counts(Model,ids,words=false){
 return Model.aggregate([{$match:{projectId:{$in:ids}}},{$group:{_id:"$projectId",count:{$sum:1},lastEditedAt:{$max:"$updatedAt"},...(words?{words:{$sum:{$ifNull:["$wordCount",0]}}}:{})}}]);
}
export async function getDashboard(req,res){
 const projects=await Project.find({ownerId:req.userId,deletedAt:null}).select("title description wordCountGoal createdAt updatedAt").lean();
 const ids=projects.map(p=>p._id);
 const groups=await Promise.all([counts(Chapter,ids),counts(Scene,ids,true),counts(Character,ids),counts(Location,ids),counts(Note,ids)]);
 const result=summarize(projects,groups);
 res.set("Cache-Control","private, no-store").json({data:result});
}
