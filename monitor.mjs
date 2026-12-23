import {readFile,mkdir,writeFile} from "node:fs/promises";
import {startDemo} from "./demo.mjs";
import {resolveTarget,apiCheck,uiCheck} from "./checks.mjs";
import {publishResult} from "./report.mjs";
const results=[],time=new Date().toISOString();
await mkdir("artifacts",{recursive:true});
let server,browser;
try{
 const config=JSON.parse(await readFile(process.env.QA_CONFIG??"monitor.config.json","utf8"));
 if(config.startDemo){const base=new URL(config.baseUrl);if(base.hostname!=="127.0.0.1"||base.protocol!=="http:")throw Error("Demo must use loopback HTTP");server=await startDemo(Number(base.port)||80);}
 const specs=[...(config.ui??[]).map(spec=>({type:"UI",spec})),...(config.api??[]).map(spec=>({type:"API",spec}))];
 if(!specs.length)throw Error("Configure at least one check");
 for(const [index,{type,spec}] of specs.entries()){
 try{
 console.log("Checking",spec.name);const url=resolveTarget(config.baseUrl,spec.path);
 if(type==="UI"&&!browser){const {chromium}=await import("playwright");browser=await chromium.launch({timeout:15000,...(process.env.QA_CHROME?{executablePath:process.env.QA_CHROME}:{})});}
 const result=type==="UI"?await uiCheck(spec,url,browser,config.timeoutMs??10000,config.baseUrl,"artifacts/failure-"+index+".png"):await apiCheck(spec,url,config.timeoutMs??10000);
 results.push({name:spec.name,type,passed:true,...result});
 }catch(error){results.push({name:spec.name,type,passed:false,error:String(error.message).slice(0,400),...(error.expected!==undefined?{expected:error.expected,actual:error.actual}:{})});}
 }
}catch(error){results.push({name:"Monitor setup",type:"setup",passed:false,error:String(error.message).slice(0,400)});}
finally{if(browser)await Promise.race([browser.close(),new Promise(r=>setTimeout(r,2000))]);if(server)await new Promise(r=>server.close(r));}
const run={id:process.env.GITHUB_RUN_ID?process.env.GITHUB_RUN_ID+"-"+(process.env.GITHUB_RUN_ATTEMPT??"1"):time,time,results};
await writeFile("artifacts/run.json",JSON.stringify(run,null,2)+"\n");await publishResult(run,process.env.QA_REPORT_DIR??"docs");
console.table(results.map(({name,passed,latencyMs,error})=>({name,passed,latencyMs,error})));process.exit(results.some(r=>!r.passed)?1:0);
