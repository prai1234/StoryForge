import test from "node:test";
import assert from "node:assert/strict";
import {z,ZodError} from "zod";
test("validation supports strict partial and extended object schemas",()=>{
 const schema=z.object({title:z.string().trim().min(1).max(150),wordCountGoal:z.number().int().min(1).max(10000000).nullable().optional()}).strict();
 assert.deepEqual(schema.parse({title:" Story ",wordCountGoal:null}),{title:"Story",wordCountGoal:null});
 assert.deepEqual(schema.partial().extend({expectedVersion:z.number().int().positive()}).parse({expectedVersion:1}),{expectedVersion:1});
 assert.throws(()=>schema.parse({title:"Story",extra:true}),ZodError);
});
test("validation retains collection bounds and credential normalization",()=>{
 const schema=z.array(z.string().regex(/^[a-f0-9]{24}$/i)).max(100);
 assert.equal(schema.safeParse(Array(101).fill("a".repeat(24))).success,false);
 assert.equal(z.string().trim().toLowerCase().email().max(254).parse(" USER@example.com "),"user@example.com");
});
