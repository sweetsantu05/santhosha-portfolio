// Owner-authorized setup for this one existing project. Never prints tokens.
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {randomUUID} from 'node:crypto'
import fs from 'node:fs'
import {loadEnv} from 'vite'
const exec=promisify(execFile),env=loadEnv('development',process.cwd(),'VITE_'),project='santhosha-portfolio-postcards'
if(env.VITE_FIREBASE_PROJECT_ID!==project)throw Error('Unexpected Firebase project; no changes made.')
async function cli(args){
 try{const {stdout}=await exec(process.execPath,['node_modules/firebase-tools/lib/bin/firebase.js',...args,'--project',project,'--non-interactive','--json'],{windowsHide:true,maxBuffer:2*1024*1024,env:{...process.env,FIREBASE_CLI_EXPERIMENTS:'appcheckadmin'}});const data=JSON.parse(stdout);if(data.status!=='success')throw Error('CLI request failed');return data.result}
 catch(e){throw Error('Firebase CLI command failed: '+args[0]+'. '+(e.code??''))}
}
const apps=await cli(['appcheck:apps:list'])
const app=apps.find(a=>a.appId===env.VITE_FIREBASE_APP_ID)
if(!app)throw Error('Configured web app does not belong to the authorized project.')
const services=await cli(['appcheck:services:list'])
const enterprise=await cli(['appcheck:providers:get','recaptcha-enterprise','--app',app.appId])
const debugFile='.env.development.local'
let token=env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN
if(!token){
 token=randomUUID()
 // Keep the private token out of shared .env.local and production-mode builds.
 const before=fs.existsSync(debugFile)?fs.readFileSync(debugFile,'utf8'):''
 fs.writeFileSync(debugFile,before+(before&&!before.endsWith('\n')?'\n':'')+'# Localhost App Check only; never commit.\nVITE_FIREBASE_APPCHECK_DEBUG_TOKEN='+token+'\n',{mode:0o600})
}
const tokens=await cli(['appcheck:debugtokens:list','--app',app.appId])
const name='Portfolio localhost development'
const existing=Array.isArray(tokens)?tokens.find(t=>t.displayName===name):undefined
if(!existing) await cli(['appcheck:debugtokens:create',token,'--app',app.appId,'--display-name',name,'--no-save-local'])
const enterpriseConfig=enterprise.config??enterprise
const report={project,webAppMatched:true,providers:enterpriseConfig.siteKey?['recaptcha-enterprise']:app.providers,enterprise:{registered:Boolean(enterpriseConfig.siteKey),siteKeyMatches:enterpriseConfig.siteKey===env.VITE_FIREBASE_APPCHECK_SITE_KEY,fields:Object.keys(enterpriseConfig)},debugRegistered:true,debugPrivateFile:debugFile,services,environment:{requiredValuesPresent:['VITE_FIREBASE_API_KEY','VITE_FIREBASE_AUTH_DOMAIN','VITE_FIREBASE_PROJECT_ID','VITE_FIREBASE_APP_ID','VITE_FIREBASE_APPCHECK_SITE_KEY'].every(k=>Boolean(env[k]?.trim())),apiKeyShape:/^AIza[\w-]{30,}$/.test(env.VITE_FIREBASE_API_KEY??''),appIdShape:/^1:\d+:web:[a-f\d]+$/i.test(env.VITE_FIREBASE_APP_ID??''),authDomainMatches:env.VITE_FIREBASE_AUTH_DOMAIN===project+'.firebaseapp.com',emulatorOff:env.VITE_USE_FIREBASE_EMULATOR==='false'}}
fs.mkdirSync('docs/fix08/live',{recursive:true});fs.writeFileSync('docs/fix08/live/setup.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,services:services.map(s=>({service:s.serviceId,mode:s.enforcementMode}))},null,2))
