import {loadEnv} from 'vite'
const env={...loadEnv('production',process.cwd(),'VITE_'),...process.env}
const required=['VITE_FIREBASE_API_KEY','VITE_FIREBASE_AUTH_DOMAIN','VITE_FIREBASE_PROJECT_ID','VITE_FIREBASE_APP_ID']
const missing=required.filter(k=>!env[k]?.trim())
const errors=[]
if(missing.length)errors.push('Missing public client values: '+missing.join(', '))
if(env.VITE_USE_FIREBASE_EMULATOR==='true')errors.push('Turn emulator mode off for a live build.')
if(env.VITE_FIREBASE_PROJECT_ID==='krishnagupta')errors.push('The reference owner’s Firebase project is not permitted.')
if(env.VITE_FIREBASE_PROJECT_ID?.startsWith('demo-'))errors.push('A demo project cannot receive live postcards.')
if(!env.VITE_FIREBASE_APPCHECK_SITE_KEY?.trim())errors.push('Register App Check and provide VITE_FIREBASE_APPCHECK_SITE_KEY before enabling public live submissions.')
if(env.VITE_FIREBASE_APPCHECK_DEBUG_TOKEN?.trim())errors.push('Move the App Check debug token to .env.development.local; production configuration must not contain it.')
if(errors.length){console.error(errors.join('\n'));process.exitCode=1}else console.log('Public build configuration is present for project '+env.VITE_FIREBASE_PROJECT_ID+'. This does not verify server rules, App Check enforcement or a live write.')
