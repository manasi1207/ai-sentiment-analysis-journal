import test from "node:test";
import assert from "node:assert/strict";
import {sentiment,summarize,validateEntries} from "./sentiment.mjs";
test("positive, negative and neutral",()=>{assert.equal(sentiment("I am excited and grateful").label,"positive");assert.equal(sentiment("I am sad and frustrated").label,"negative");assert.equal(sentiment("I had lunch").label,"neutral");});
test("negation and modifiers",()=>{assert.equal(sentiment("I am not happy").label,"negative");assert.ok(sentiment("extremely happy").score>sentiment("happy").score);assert.equal(sentiment("not bad").label,"positive");});
test("summary",()=>{assert.equal(summarize([{sentiment:sentiment("happy")}]).counts.positive,1);assert.equal(summarize([]).count,0);});
test("validate import and recompute sentiment",()=>{const entry={id:"id",title:"test",text:"happy",date:"2026-01-01",sentiment:{label:"negative"}};assert.equal(validateEntries([entry])[0].sentiment.label,"positive");assert.throws(()=>validateEntries([entry,entry]));assert.throws(()=>validateEntries([{text:"bad"}]));});
