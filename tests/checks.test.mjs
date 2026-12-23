import test from "node:test";
import assert from "node:assert/strict";
import {resolveTarget,checkJson,apiCheck} from "../checks.mjs";
import {startDemo} from "../demo.mjs";
import {dashboard,totals} from "../report.mjs";
test("reject off-origin URLs and permit local paths",()=>{assert.equal(resolveTarget("https://example.test","/health"),"https://example.test/health");assert.throws(()=>resolveTarget("https://example.test","https://other.test/x"));});
test("JSON checks validate nested fields and false/zero values",()=>{checkJson({requiredFields:["a.b"],expected:{"a.b":false}},{a:{b:false}});assert.throws(()=>checkJson({requiredFields:["a.b"]},{a:{}}));assert.throws(()=>checkJson({expected:{n:0}},{n:1}));});
test("real demo API happy and negative paths",async()=>{const server=await startDemo(0);try{const base="http://127.0.0.1:"+server.address().port;await apiCheck({status:200,contentType:"application/json",expected:{status:"ok"}},base+"/api/health",3000);await apiCheck({status:404,expected:{error:"not_found"}},base+"/api/nope",3000);await assert.rejects(apiCheck({status:200},base+"/api/nope",3000),{expected:200,actual:404});}finally{await new Promise(r=>server.close(r));}});
test("dashboard escapes untrusted check names",()=>{const results=[{name:"<script>",passed:true,latencyMs:12},{name:"bad",passed:false,error:"<bad>"}];assert.deepEqual(totals(results),{passed:1,total:2,avgMs:12});const html=dashboard([{time:"2020-01-01",results}]);assert.ok(html.includes("&lt;script&gt;")&&!html.includes("<script>"));});
