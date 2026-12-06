import test from "node:test";
import assert from "node:assert/strict";
import {checkLocal} from "../src/local-continuity.js";
const pop={_id:"abc",name:"pop",age:209,appearance:{eyeColor:"red",hairColor:"gray"}};
test("finds all three explicit contradictions in the sample scene",()=>{
 const scene="Pop was twenty years old. His bright blue eyes sparkled beneath his long black hair.";
 const issues=checkLocal(scene,[pop]);assert.equal(issues.length,3);
 for(const issue of issues){assert.equal(issue.entityId,"abc");assert.ok(scene.includes(issue.evidence));}
});
test("matching facts and color synonyms do not warn",()=>assert.deepEqual(checkLocal("Pop was 209 years old. His red eyes and grey hair shone.",[pop]),[]));
test("does not attribute an unrelated named sentence to Pop",()=>assert.deepEqual(checkLocal("Pop was 209 years old. Bob had blue eyes. His black hair shone.",[pop]),[]));
test("ignores missing profile facts, negation, and duplicate names",()=>{
 assert.deepEqual(checkLocal("Pop was twenty years old. His blue eyes shone.",[{...pop,age:null,appearance:{}}]),[]);
 assert.deepEqual(checkLocal("Pop was not twenty years old.",[pop]),[]);
 assert.deepEqual(checkLocal("Pop was twenty years old.",[pop,{...pop,_id:"def"}]),[]);
});
test("supports possessive descriptions and compound ages",()=>assert.equal(checkLocal("Pop was twenty-one years old. Pop's blue eyes shone.",[pop]).length,2));
