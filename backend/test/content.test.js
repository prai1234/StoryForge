import {test} from "node:test";import assert from "node:assert/strict";import {wordCount} from "../src/content.js";
test("counts words and whitespace",()=>{assert.equal(wordCount("Arjun entered the temple."),4);assert.equal(wordCount("  \n  "),0);assert.equal(wordCount("one\ntwo"),2);});
