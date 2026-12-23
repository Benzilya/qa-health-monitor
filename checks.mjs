import {isDeepStrictEqual} from "node:util";
import {performance} from "node:perf_hooks";
export function assertEqual(label,expected,actual){if(!isDeepStrictEqual(expected,actual)){const error=new Error(label);error.expected=expected;error.actual=actual??null;throw error;}}
function valueAt(json,key){return key.split(".").reduce((v,k)=>v!==null&&typeof v==="object"&&Object.hasOwn(v,k)?v[k]:undefined,json);}
export function checkJson(spec,json){
 for(const field of spec.requiredFields??[])assertEqual("Required JSON field: "+field,true,valueAt(json,field)!==undefined);
 for(const [field,expected] of Object.entries(spec.expected??{}))assertEqual("JSON field: "+field,expected,valueAt(json,field));
}
export function resolveTarget(baseUrl,path){
 const url=new URL(path,baseUrl),base=new URL(baseUrl);
 if(!["http:","https:"].includes(url.protocol)||url.origin!==base.origin||url.username||url.password)throw Error("Check paths must remain on configured HTTP(S) origin");
 return url.href;
}
export async function apiCheck(spec,url,timeout){
 const start=performance.now(),response=await fetch(url,{method:"GET",redirect:"manual",signal:AbortSignal.timeout(timeout)}),body=await response.text(),latency=Math.round(performance.now()-start);
 assertEqual("HTTP status",spec.status??200,response.status);
 if(spec.maxLatencyMs!=null)assertEqual("Latency <= "+spec.maxLatencyMs+" ms",true,latency<=spec.maxLatencyMs);
 if(spec.contentType)assertEqual("Content-Type",spec.contentType,response.headers.get("content-type")?.split(";")[0].trim().toLowerCase());
 if(spec.requiredFields?.length||Object.keys(spec.expected??{}).length)checkJson(spec,JSON.parse(body));
 return {latencyMs:latency};
}
export async function uiCheck(spec,url,browser,timeout,baseUrl,screenshotPath){
 const start=performance.now(),context=await browser.newContext({viewport:spec.viewport??{width:1280,height:800}}),page=await context.newPage(),errors=[];
 page.on("pageerror",error=>errors.push(String(error).slice(0,200)));
 try{
 const response=await page.goto(url,{waitUntil:"load",timeout}),latency=Math.round(performance.now()-start);
 assertEqual("Navigation origin",new URL(baseUrl).origin,new URL(page.url()).origin);
 assertEqual("Page HTTP status",spec.status??200,response?.status());
 for(const entry of spec.selectors??[]){const locator=page.locator(entry.selector).first();await locator.waitFor({state:"visible",timeout});if(entry.text!==undefined)assertEqual("Visible text contains "+entry.selector,true,(await locator.innerText()).includes(entry.text));}
 for(const path of spec.links??[]){
 const linkUrl=resolveTarget(baseUrl,path);
 const visible=await page.locator("a[href]").evaluateAll((anchors,target)=>anchors.some(a=>a.href===target&&!!(a.offsetWidth||a.offsetHeight||a.getClientRects().length)),linkUrl);
 assertEqual("Visible link: "+path,true,visible);
 const response=await context.request.get(linkUrl,{timeout,maxRedirects:0});assertEqual("Link returns 2xx: "+path,true,response.ok());await response.dispose();
 }
 if(spec.noHorizontalScroll)assertEqual("No horizontal overflow",true,await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 if(spec.noPageErrors)assertEqual("Uncaught JavaScript error count",0,errors.length);
 return {latencyMs:latency};
 }catch(error){await page.screenshot({path:screenshotPath,timeout:3000}).catch(()=>{});throw error;}finally{await Promise.race([context.close(),new Promise(r=>setTimeout(r,2000))]);}
}
