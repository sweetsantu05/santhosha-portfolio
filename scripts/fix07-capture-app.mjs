import {chromium} from 'playwright'
import {randomUUID} from 'node:crypto'
import fs from 'node:fs'
const out='public/projects/devcollab'
fs.mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const context=await browser.newContext({viewport:{width:1440,height:900}})
const page=await context.newPage()
async function post(path,data,token){const r=await context.request.post('http://127.0.0.1:5174/api/v1'+path,{data,headers:token?{Authorization:'Bearer '+token}:{}});if(!r.ok())throw Error(path+': '+r.status()+' '+await r.text());return r.json()}
try{
 const account=await post('/auth/register',{name:'Studio engineer',email:'studio-'+randomUUID()+'@example.com',password:randomUUID()})
 const token=account.access_token
 const w=await post('/workspaces',{name:'Studio Labs'},token),prefix='/workspaces/'+w.id
 const project=await post(prefix+'/projects',{name:'Developer Platform',key:'DEV',description:'A synthetic engineering workspace for release planning, issue tracking and team collaboration.'},token)
 const issues=[]
 for(const [title,status,priority,type] of [['Keep issue updates in sync','in_progress','high','feature'],['Improve keyboard navigation','todo','medium','improvement'],['Validate workspace permissions','in_review','urgent','task'],['Document release health checks','done','medium','task'],['Handle reconnect after network loss','testing','high','bug'],['Add clear empty states','backlog','low','improvement']]){
   issues.push(await post(prefix+'/projects/'+project.id+'/issues',{title,status,priority,type,description:'Synthetic demo task for the Developer Platform project.',labels:['release']},token))
 }
 await post(prefix+'/projects/'+project.id+'/issues/'+issues[0].id+'/comments',{body:'The status update now persists after reload. Next, verify the reconnect path.'},token)
 await post(prefix+'/intel/knowledge',{title:'Release checklist',body:'# Release checklist\n\nVerify workspace permissions, run regression tests and check service health before rollout.\n\n## Reconnect checks\nConfirm that issue updates remain available after a connection is restored.',project_id:project.id,tags:['release','engineering']},token)
 const channel=await post(prefix+'/channels',{name:'release-planning'},token)
 await post(prefix+'/channels/'+channel.id+'/messages',{body:'Release checks are ready. Please verify workspace permissions and reconnect behavior before rollout.',client_id:randomUUID()},token)
 // Refresh-cookie authentication is supplied by the real registration endpoint.
 const shots=[]
 for(const size of ['desktop','mobile']){
   await page.setViewportSize(size==='desktop'?{width:1440,height:900}:{width:390,height:844})
   for(const [name,route] of [['overview','/overview'],['projects','/projects'],['board','/projects/'+project.id],['issue','/projects/'+project.id],['collaboration','/collaboration'],['knowledge','/intelligence']]){
     await page.goto('http://127.0.0.1:5174'+route,{waitUntil:'networkidle'})
     if(name==='knowledge') await page.getByRole('button',{name:'Knowledge documents',exact:true}).click()
     if(name==='issue') await page.getByRole('button',{name:'Keep issue updates in sync',exact:true}).click()
     await page.evaluate(() => document.fonts.ready)
     if(name==='board' && size==='mobile') await page.locator('.lane').first().scrollIntoViewIfNeeded()
     await page.waitForTimeout(900)
     if((await page.locator('body').innerText()).includes('Unable to display')) throw Error('Route failed '+route)
     fs.mkdirSync(out+'/'+size,{recursive:true});const file=`${size}/${name}.jpg`
     await page.screenshot({path:out+'/'+file,type:'jpeg',quality:86})
     const capturedUrl=new URL(page.url())
     shots.push({file,viewport:size==='desktop'?{width:1440,height:900}:{width:390,height:844},route:capturedUrl.pathname+capturedUrl.search,label:name,bytes:fs.statSync(out+'/'+file).size})
   }
 }
 fs.writeFileSync(out+'/manifest.json',JSON.stringify({repository:'https://github.com/sweetsantu05/ai-dev-collab-platform',branch:'feature/devcollab-initial-platform',commit:'470adca795a6730ef1e8d14ddf7e87fc4da77520',captured:new Date().toISOString(),runtime:'Unmodified native FastAPI + Vite application, isolated SQLite demo database; AI_PROVIDER=demo. PostgreSQL/worker/vector behavior is not claimed by these captures.',data:'Synthetic Studio Labs workspace and Developer Platform project. Mobile images show the responsive web app, not a native app.',screenshots:shots},null,2))
 console.log(JSON.stringify({screenshots:shots.length,project:project.id,bytes:shots.reduce((n,s)=>n+s.bytes,0)}))
}finally{await browser.close()}
