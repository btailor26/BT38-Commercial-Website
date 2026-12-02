// One-time additive lookup migration; no thread, application, message or receipt is rewritten.
import {hash} from './partner-policy.js';
export async function seedMessageLookups(raw,store){
 const marker='content/meta/message-lookups-v1.json';let indexed=0;
 if(await raw.get(marker))return {indexed};
 const writes=[],seen=new Set();
 for(const prefix of ['messages/threads/','referrals/applications/']){
  const page=await raw.list({prefix,limit:1000});if(page.truncated)throw Error('Index migration requires a reviewed bounded batch.');
  for(const row of page.objects){
   const object=await raw.get(row.key);if(!object)continue;const value=await object.json();
   const id=prefix.startsWith('messages/')?value.id:await hash('partner:'+value.owner+':application');
   if(!id||!value.owner)throw Error('An existing conversation requires administrator review.');
   const key=prefix.startsWith('messages/')?row.key:'messages/threads/partner/'+await hash(value.owner)+'/'+id+'.json',lookup='messages/lookup/'+id+'.json';
   if(seen.has(lookup)||await raw.get(lookup))continue;seen.add(lookup);writes.push({key:lookup,body:JSON.stringify({key}),etag:null});indexed++;
  }
 }
 writes.push({key:marker,body:JSON.stringify({at:new Date().toISOString(),indexed}),etag:null});
 if(!await store.atomicUpdate(writes))throw Error('Index migration changed concurrently. Retry safely.');
 return {indexed};
}
