import {test} from "node:test";
import assert from "node:assert/strict";
import {summarize} from "../src/dashboard-math.js";
test("empty dashboard has zero counts",()=>{const r=summarize([], [[],[],[],[],[]]);assert.equal(r.statistics.Projects,0);assert.equal(r.statistics.Words,0);assert.deepEqual(r.projects,[])});
test("groups counts and latest activity by project",()=>{const r=summarize([{_id:"a",updatedAt:"2026-01-01"},{_id:"b",updatedAt:"2026-01-02"}],[[],[{_id:"a",count:2,words:42,lastEditedAt:"2026-01-03"}],[],[],[]]);assert.equal(r.statistics.Words,42);assert.equal(r.statistics.Scenes,2);assert.equal(r.projects[0]._id,"a");assert.equal(r.projects[1].wordCount,0)});
