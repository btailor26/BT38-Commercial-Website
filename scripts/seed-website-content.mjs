// Approved additive content/index migration only. No credentials or private records are logged.
import {NeonRecordStore} from '../worker/neon-record-store.js';
import {eventStore} from '../worker/commercial-events.js';
import {seedApprovedContent} from '../worker/account-content.js';
import {hash} from '../worker/partner-policy.js';
if(!process.env.WEBSITE_DATABASE_URL)throw Error('Dedicated website database configuration is required.');
const raw=new NeonRecordStore(process.env.WEBSITE_DATABASE_URL),store=eventStore(raw);
try{
 const result=await seedApprovedContent(store);
 const marker='content/meta/message-lookups-v1.json';let indexed=0;
 if(!await raw.get(marker)){const writes=[],seen=new Set();for(const prefix of ['messages/threads/','referrals/applications/']){const page=await raw.list({prefix,limit:1000});if(page.truncated)throw Error('Index migration requires a reviewed bounded batch.');for(const row of page.objects){const value=await(await raw.get(row.key)).json(),id=prefix.startsWith('messages/')?value.id:await hash('partner:'+value.owner+':application'),key=prefix.startsWith('messages/')?row.key:'messages/threads/partner/'+await hash(value.owner)+'/'+id+'.json',lookup='messages/lookup/'+id+'.json';if(seen.has(lookup)||await raw.get(lookup))continue;seen.add(lookup);writes.push({key:lookup,body:JSON.stringify({key}),etag:null});indexed++;}}writes.push({key:marker,body:JSON.stringify({at:new Date().toISOString(),indexed}),etag:null});if(!await store.atomicUpdate(writes))throw Error('Index migration changed concurrently. Retry safely.');}
 console.log(JSON.stringify({migration:result.version,approved_content_created:result.created,message_lookups_created:indexed,commit:process.env.BT38_SOURCE_COMMIT||null}));
}catch{console.error('Approved website content/index migration failed. Existing records were not overwritten.');process.exitCode=1;}
