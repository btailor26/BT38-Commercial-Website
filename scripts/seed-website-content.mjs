// Approved additive content/index migration only. No credentials or private records are logged.
import {NeonRecordStore} from '../worker/neon-record-store.js';
import {eventStore} from '../worker/commercial-events.js';
import {seedApprovedContent} from '../worker/account-content.js';
import {seedMessageLookups} from '../worker/message-index-migration.js';
if(!process.env.WEBSITE_DATABASE_URL)throw Error('Dedicated website database configuration is required.');
const raw=new NeonRecordStore(process.env.WEBSITE_DATABASE_URL),store=eventStore(raw);
try{
 const result=await seedApprovedContent(store);
 const {indexed}=await seedMessageLookups(raw,store);
 console.log(JSON.stringify({migration:result.version,approved_content_created:result.created,message_lookups_created:indexed,commit:process.env.BT38_SOURCE_COMMIT||null}));
}catch{console.error('Approved website content/index migration failed. Existing records were not overwritten.');process.exitCode=1;}
