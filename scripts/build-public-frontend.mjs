// Bundle complete editable approved pages/assets; derive assistant answers from their visible content.
import {readFile,mkdir,writeFile} from 'node:fs/promises';import {createHash} from 'node:crypto';import {parse} from 'parse5';
const manifest=JSON.parse(await readFile('frontend/manifest.json','utf8')),pages={},assets={};
for(const [route,page]of Object.entries(manifest.pages))pages[route]=await readFile(page.file,'utf8');
const definitions={...manifest.assets};for(const [name,mime]of [['account.css','text/css'],['public.css','text/css'],['public-bindings.css','text/css'],['public.js','application/javascript'],['carousel.js','application/javascript'],['chat.js','application/javascript']])definitions['/assets/'+name]={file:'frontend/'+name,mime:mime+'; charset=utf-8'};
for(const [route,asset]of Object.entries(definitions)){const bytes=await readFile(asset.file),sha=createHash('sha256').update(bytes).digest('hex');if(asset.sha256&&asset.sha256!==sha)throw Error('Approved asset integrity mismatch: '+asset.file);assets[route]={mime:asset.mime,base64:bytes.toString('base64'),sha256:sha};}
const attr=(n,key)=>n.attrs?.find(a=>a.name===key)?.value;
const walk=(n,predicate)=>[...(predicate(n)?[n]:[]),...(n.childNodes||[]).flatMap(c=>walk(c,predicate))];
const text=n=>n.nodeName==='#text'?n.value:['script','style'].includes(n.tagName)?'':(n.childNodes||[]).map(text).join(' ');
const clean=n=>text(n).replace(/\s+/g,' ').trim();const home=parse(pages['/']);
const knowledge=walk(home,n=>n.tagName==='details').map(n=>{const summary=n.childNodes.find(c=>c.tagName==='summary');return {question:clean(summary),answer:n.childNodes.filter(c=>c!==summary).map(clean).join(' ').replace(/\s+/g,' ').trim(),source:'/#faqs'};});
if(knowledge.length!==27)throw Error('All 27 approved FAQ answers must be present.');
for(const id of ['services','price','about']){const section=walk(home,n=>attr(n,'id')===id)[0];if(!section)throw Error('Missing approved section '+id);}
// General topics map to specific public FAQs, never a second manually maintained answer list.
const cls=(n,c)=>(attr(n,'class')||'').split(' ').includes(c),plans=walk(home,n=>cls(n,'plan'));
const productKeys=['bespoke_quote','audit','system','connected','bespoke'],catalogue={};
for(let i=0;i<productKeys.length;i++){const plan=plans[i],name=walk(plan,n=>n.tagName==='h3')[0],price=walk(plan,n=>cls(n,'plan-price'))[0];if(!name||!price)throw Error('Incomplete approved product catalogue');const amount=Math.round(Number(clean(price).replace(/[^0-9.]/g,''))*100);if(!Number.isSafeInteger(amount)||amount<(i===0?0:1))throw Error('Invalid published price');catalogue[productKeys[i]]={key:productKeys[i],name:clean(name),amount,detail:walk(plan,n=>n.tagName==='li').map(clean).join('. '),self_hosted:i>1,quote_only:i===0};}
const auditStandard=Number(attr(walk(plans[1],n=>attr(n,'data-standard-price-pence')!==undefined)[0],'data-standard-price-pence'));if(!Number.isSafeInteger(auditStandard)||auditStandard<=catalogue.audit.amount)throw Error('Invalid audit standard price');catalogue.audit.standard_amount=auditStandard;catalogue.audit.discount_percent=Math.floor(100*(auditStandard-catalogue.audit.amount)/auditStandard);catalogue.audit.summary='60-minute consultation, written recommendations within three working days and a private recorded video walkthrough. Implementation is quoted separately.';
const table=walk(home,n=>n.tagName==='table'&&cls(n,'comparison'))[0];const comparison=walk(table,n=>n.tagName==='tr').slice(1).map(n=>(n.childNodes||[]).filter(c=>['td','th'].includes(c.tagName)).map(clean));
const knowledgeVersion=createHash('sha256').update(pages['/']).digest('hex');
await mkdir('.generated',{recursive:true});await writeFile('.generated/public-frontend.json',JSON.stringify({pages,assets,knowledge,knowledgeVersion,catalogue,comparison}));
console.log(`Built ${Object.keys(pages).length} approved public pages, ${Object.keys(manifest.assets).length} original assets and ${knowledge.length} source-derived answers.`);
