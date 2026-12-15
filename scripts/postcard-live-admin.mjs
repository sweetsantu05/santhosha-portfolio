// Trusted owner test helper. Never imported by the browser or shipped in dist.
// Uses the Firebase CLI's existing signed-in account; no new service key.
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const {getGlobalDefaultAccount}=require('firebase-tools/lib/auth')
const {requireAuth}=require('firebase-tools/lib/requireAuth')
const {Client}=require('firebase-tools/lib/apiv2')
const project='santhosha-portfolio-postcards',base=`projects/${project}/databases/(default)`
let client
export async function ownerRequest(method,path,body,queryParams){
 if(!client){const account=getGlobalDefaultAccount();if(!account)throw Error('Firebase CLI sign-in is required.');await requireAuth({project,nonInteractive:true,...account});client=new Client({urlPrefix:'https://firestore.googleapis.com',apiVersion:'v1',auth:true})}
 const result=await client.request({method,path,body,queryParams});return result.body
}
export async function readTestPostcard(id){return ownerRequest('GET',`${base}/documents/postcards/${encodeURIComponent(id)}`)}
export async function moderateTestPostcard(id,status){
 const existing=await readTestPostcard(id)
 if(!existing.fields?.message?.stringValue?.startsWith('Portfolio live integration test '))throw Error('Refusing to modify a non-test postcard.')
 if(!['approved','rejected'].includes(status))throw Error('Invalid moderation state')
 return ownerRequest('PATCH',`${base}/documents/postcards/${encodeURIComponent(id)}`,{fields:{moderationStatus:{stringValue:status}}},{'updateMask.fieldPaths':'moderationStatus'})
}
export async function removeTestPostcard(id){
 const existing=await readTestPostcard(id)
 if(!existing.fields?.message?.stringValue?.startsWith('Portfolio live integration test '))throw Error('Refusing to delete a non-test postcard.')
 return ownerRequest('DELETE',`${base}/documents/postcards/${encodeURIComponent(id)}`)
}
export async function findTestPostcards(message){
 if(!message.startsWith('Portfolio live integration test '))throw Error('Unexpected test prefix')
 const result=await ownerRequest('POST',`${base}/documents:runQuery`,{structuredQuery:{from:[{collectionId:'postcards'}],where:{fieldFilter:{field:{fieldPath:'message'},op:'EQUAL',value:{stringValue:message}}},limit:5}})
 return result.filter(row=>row.document).map(row=>row.document)
}
