import test from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import {Project} from "../src/models.js";
const project=goal=>new Project({ownerId:new mongoose.Types.ObjectId(),title:"Test project",...goal});
test("optional project goal accepts omitted and null values",()=>{for(const goal of [{},{wordCountGoal:null}])assert.equal(project(goal).validateSync(),undefined)});
test("project goal accepts valid integers and rejects invalid ranges or fractions",()=>{for(const wordCountGoal of [1,80000,10000000])assert.equal(project({wordCountGoal}).validateSync(),undefined);for(const wordCountGoal of [0,-1,1.5,10000001])assert.ok(project({wordCountGoal}).validateSync()?.errors.wordCountGoal)});
