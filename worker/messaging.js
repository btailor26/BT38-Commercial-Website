import {salesThreadAccess,sharedThreads} from './sales-api.js';
import {scan,eventStream} from './commercial-events.js';
import {hash,appKey,jsonRecord} from './partner-policy.js';
const uuid=x=>/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(x||'');
const root=(workspace,owner)=>'messages/threads/'+workspace+'/'+owner+'/';
const cursor=m=>m.created_at+'|'+m.id;
async function partnerMessageCutoff(store,t,user,workspace,admin){if(admin||workspace!=='partner'||!t.sales_ref)return -Infinity;const r=await jsonRecord(store,'records/enquiry/'+t.sales_ref+'.json');return r?.referral?.owner===user?Date.parse(r.referral.assigned_at||r.date):Infinity;}
async function partnerMessageVisible(store,t,m,user,workspace,admin){return Date.parse(m.created_at)>=await partnerMessageCutoff(store,t,user,workspace,admin);}
const fail=(message,status=400)=>{throw Object.assign(Error(message),{status});};
export const applicationConversation=async owner=>({id:await hash('partner:'+owner+':application'),workspace:'partner',owner,reference:'application',subject:'Partner application',status:'open'});
const threadKey=async t=>root(t.workspace,await hash(t.owner))+t.id+'.json';
const messagePrefix=id=>'messages/items/'+id+'/';
const receiptKey=async(t,user)=>'messages/read/'+t.id+'/'+await hash(user)+'.json';
function messageView(m,admin,user){return {...m,from_self:m.sender===user,sender:admin?m.sender:m.sender_role==='admin'?'BT38 administration':m.owner};}
async function accessible(store,id,user,admin,workspace,hint){
 if(typeof id!=='string'||!/^[a-f0-9]{64}$/.test(id))fail('Conversation not found.',404);
 let t=await jsonRecord(store,root(workspace,await hash(user))+id+'.json');
 if(!t){const index=await jsonRecord(store,'messages/lookup/'+id+'.json');if(index?.key)t=await jsonRecord(store,index.key);}
 if(!t&&admin&&!hint){const page=await store.list({prefix:'referrals/applications/',limit:100});if(page.truncated)fail('Legacy conversation lookup requires the approved index migration.',503);for(const row of page.objects){const a=await jsonRecord(store,row.key),v=await applicationConversation(a.owner);if(v.id===id){t={...v,name:a.name,company:a.company,email:a.email,application_status:a.status};break;}}}
 if(!t){const owner=admin?hint:user;if(owner){const a=await jsonRecord(store,await appKey(owner)),v=await applicationConversation(owner);if(a&&v.id===id)t={...v,name:a.name,company:a.company,email:a.email,application_status:a.status};}}
 if(!t||!await salesThreadAccess(store,t,user,workspace,admin))fail('Conversation not found.',404);return t;
}
const ticketReference=t=>t.ticket_reference||'BT38-M-'+t.id.slice(0,10).toUpperCase();
export async function messageWrite(store,t,{id=crypto.randomUUID(),content,sender,sender_role='admin',type='message',at=new Date().toISOString()}){
 const key=await threadKey(t),old=await store.get(key),prior=old?await old.json():t;
 at=new Date(Math.max(Date.parse(at),Date.parse(prior.last_at||'1970-01-01')+1)).toISOString();
 const item={id,conversation_id:t.id,owner:t.owner,workspace:t.workspace,reference:t.reference,sender,sender_role,partner_owner:t.partner_owner||null,sales_ref:t.sales_ref||null,channel:t.channel||null,participants:[t.owner,...(t.partner_owner?[t.partner_owner]:[]),'authorised_administrators'],content,created_at:at,type};
 const next={...prior,...t,ticket_reference:ticketReference(t),last_at:at,last_message_id:id,updated_at:at};const lookupKey='messages/lookup/'+t.id+'.json',lookup=await store.get(lookupKey);
 return {message:item,thread:next,writes:[{key,body:JSON.stringify(next),etag:old?.etag??null},{key:lookupKey,body:JSON.stringify({key}),etag:lookup?.etag??null},{key:messagePrefix(t.id)+id+'.json',body:JSON.stringify(item),etag:null}]};
}
export async function applicationMessageWrites(store,application,actor,type,explanation){const t=await applicationConversation(application.owner);t.name=application.name;t.company=application.company;t.email=application.email;t.application_status=application.status;return messageWrite(store,t,{sender:actor,sender_role:['application_submitted','application_updated','additional_model_submitted'].includes(type)?'owner':'admin',type,content:explanation,at:application.updated_at});}
export async function messageProjection(event,store,{user,admin,view}){if(!['message','message_read'].includes(event.kind))return null;const item=await jsonRecord(store,event.key);if(!item)return null;const currentThread=await jsonRecord(store,await threadKey({id:item.conversation_id,workspace:item.workspace,owner:item.owner}));if(!currentThread||!await salesThreadAccess(store,currentThread,user,view,admin))return null;if(event.kind==='message_read'){if(item.reader!==user)return null;return {kind:'message_read',receipt:item};}if(!await partnerMessageVisible(store,currentThread,item,user,view,admin))return null;const thread={...currentThread,ticket_reference:ticketReference(currentThread)};return {kind:'message',message:messageView(item,admin,user),thread};}
export async function messagingApi(req,env,url,h){const user=req.headers.get('oai-authenticated-user-id'),email=req.headers.get('oai-authenticated-user-email'),adminPath=url.pathname.startsWith('/api/admin/'),admin=!!user&&h.ADMIN(req,env),workspace=url.searchParams.get('workspace')||'partner';
 if(!user||!email)return h.json({error:'Sign in with Google to continue.'},401);if(adminPath&&!admin)return h.json({error:'Administrator access required.'},403);if(!['partner','customer'].includes(workspace))return h.json({error:'Choose a workspace.'},400);if(req.method!=='GET'&&req.headers.get('origin')!==url.origin)return h.json({error:'Invalid origin.'},403);
 try{const store=env.BUCKET,path=url.pathname;
 if(path.endsWith('/events')&&req.method==='GET')return eventStream(req,env,{user,admin:adminPath,view:workspace,project:messageProjection});
 if(req.method==='GET'&&url.searchParams.get('conversation_id')){const t=await accessible(store,url.searchParams.get('conversation_id'),user,adminPath,workspace,url.searchParams.get('recipient_owner')),messages=[];for(const m of await scan(store,messagePrefix(t.id)))if(await partnerMessageVisible(store,t,m,user,workspace,adminPath))messages.push(messageView(m,adminPath,user));return h.json({threads:[{...t,ticket_reference:ticketReference(t)}],messages,receipts:[await jsonRecord(store,await receiptKey(t,user))].filter(Boolean)});}
 if(req.method==='GET'){const started=new Date().toISOString()+'|';let threads=await scan(store,adminPath?'messages/threads/':root(workspace,await hash(user)));
 if(!adminPath&&workspace==='partner')threads.push(...await sharedThreads(store,user));
 const apps=adminPath?await scan(store,'referrals/applications/'):workspace==='partner'?[await jsonRecord(store,await appKey(user))].filter(Boolean):[];
 for(const a of apps){const t=await applicationConversation(a.owner);if(!threads.some(x=>x.id===t.id))threads.push({...t,name:a.name,company:a.company,email:a.email,application_status:a.status,created_at:a.created_at});}
 threads=(await Promise.all(threads.map(async t=>await salesThreadAccess(store,t,user,workspace,adminPath)?t:null))).filter(Boolean);const messages=[],receipts=[];for(const t of threads){const cutoff=await partnerMessageCutoff(store,t,user,workspace,adminPath);for(const m of await scan(store,messagePrefix(t.id)))if(Date.parse(m.created_at)>=cutoff)messages.push(m);const r=await jsonRecord(store,await receiptKey(t,user));if(r)receipts.push(r);}
 return h.json({threads:threads.map(t=>({...t,ticket_reference:ticketReference(t)})),messages:messages.sort((a,b)=>cursor(a).localeCompare(cursor(b))).map(m=>messageView(m,adminPath,user)),receipts,cursor:started});}
 const d=await h.body(req);
 if(path.endsWith('/read')&&req.method==='POST'){if(typeof d.conversation_id!=='string'||!uuid(d.message_id))fail('Choose a saved message.');const t=await accessible(store,d.conversation_id,user,adminPath,workspace,d.recipient_owner),m=await jsonRecord(store,messagePrefix(t.id)+d.message_id+'.json');if(!m||!await partnerMessageVisible(store,t,m,user,workspace,adminPath))fail('Message not found.',404);const key=await receiptKey(t,user),old=await store.get(key),prior=old?await old.json():null,next={conversation_id:t.id,owner:t.owner,workspace:t.workspace,reader:user,through:cursor(m),read_at:new Date().toISOString()};if(prior?.through>=next.through)return h.json({receipt:prior});const ok=await store.put(key,JSON.stringify(next),old?{onlyIf:{etagMatches:old.etag}}:{onlyIf:{etagDoesNotMatch:'*'}});if(ok===null)fail('Read status changed. Retry.',409);return h.json({receipt:next});}
 if(req.method!=='POST')fail('Not found.',404);if(!uuid(d.id)||typeof d.content!=='string'||!d.content.trim()||d.content.length>6000||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(d.content))fail('Enter a message of 1–6000 characters.');
 let t;if(d.conversation_id)t=await accessible(store,d.conversation_id,user,adminPath,workspace,d.recipient_owner);else {
 const targetWorkspace=adminPath?d.recipient_workspace:workspace,owner=adminPath?d.recipient_owner:user;if(!['customer','partner'].includes(targetWorkspace)||typeof owner!=='string'||!owner.startsWith('google:'))fail('Select an existing customer or partner.');
 const profile=await jsonRecord(store,targetWorkspace==='customer'?'customers/accounts/'+await hash(owner)+'.json':await appKey(owner))||(targetWorkspace==='partner'?await jsonRecord(store,'referrals/profiles/'+await hash(owner)+'.json'):null);if(!profile)fail(targetWorkspace==='customer'?'Complete the customer company profile first.':'Partner application not found.',409);
 if(typeof d.subject!=='string'||!d.subject.trim()||d.subject.length>150)fail('Enter a subject of up to 150 characters.');
 t={id:await hash(targetWorkspace+':'+owner+':'+d.id),workspace:targetWorkspace,owner,reference:targetWorkspace,subject:d.subject.trim(),name:profile.name,company:profile.company,email:profile.email,status:'open',created_at:new Date().toISOString(),...(targetWorkspace==='partner'?{application_status:profile.status}:{})};t.ticket_reference=ticketReference(t);
 }

 const prior=await jsonRecord(store,messagePrefix(t.id)+d.id+'.json');if(prior){if(!await partnerMessageVisible(store,t,prior,user,workspace,adminPath))fail('Message not found.',404);if(prior.sender!==user||prior.content!==d.content.trim())fail('Message reference conflict.',409);return h.json({thread:t,message:messageView(prior,adminPath,user)});}
 const write=await messageWrite(store,t,{id:d.id,content:d.content.trim(),sender:user,sender_role:adminPath?'admin':'owner'});if(!await store.atomicUpdate(write.writes))fail('Conversation changed. Retry your message.',409);return h.json({thread:write.thread,message:messageView(write.message,adminPath,user)},201);
 }catch(e){return h.json({error:e.status?e.message:'Messaging is temporarily unavailable. Your saved history is preserved.'},e.status||503);}}
