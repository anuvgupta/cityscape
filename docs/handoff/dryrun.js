const fs=require('fs');
const src=fs.readFileSync(process.argv[2],'utf8').replace('export const meta','const meta');
let n=0;
function fake(schema){ if(!schema) return 'ok'; const o={}; for(const [k,v] of Object.entries(schema.properties||{})){ o[k]= v.type==='array'?['x']: v.type==='number'?5: v.type==='object'?fake(v):'s'; } return o; }
const agent=async(p,o={})=>{ n++; if(typeof p!=='string') throw new Error('prompt not string'); return fake(o.schema); };
const parallel=async(ts)=>Promise.all(ts.map(t=>t().catch(e=>{console.log('THUNK ERR',e.message);return null})));
const phase=()=>{}, log=()=>{};
new Function('agent','parallel','pipeline','phase','log','args','budget','return (async()=>{'+src+'})()')(agent,parallel,null,phase,log,undefined,{total:null})
 .then(r=>console.log('completed; agents:',n)).catch(e=>console.log('ERR',e.stack.split('\n').slice(0,3).join(' | ')));
