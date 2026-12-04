// Contractual full-settlement gate. No transfers, inferred tax rates or production reconciliation.
const read=async(store,key)=>{const r=await store.get(key);return r?r.json():null;};
const verified=e=>e.verification==='admin_verified'||e.verified_by==='revolut_completed_order';
async function rows(store,prefix,path,value){if(store.matching)return store.matching(prefix,path,value);const out=[];let cursor;do{const page=await store.list({prefix,cursor,limit:1000});for(const obj of page.objects){const r=await read(store,obj.key);if(path.split('.').reduce((v,k)=>v?.[k],r)===value)out.push(r);}cursor=page.truncated?page.cursor:null;}while(cursor);return out;}
export async function commissionSettlement(store,project){
 const blockers=[],quotes=(project.sales?.quotes||[]).filter(q=>q.approval&&q.response?.status==='accepted'&&!q.superseded_at),quote=quotes.at(-1);let due=quote?.amount_pence,source=quote?'accepted_quotation':null;
 if(!due&&project.quote?.published){due=project.quote.amount_pence;source='authorised_project_quotation';}
 if(!Number.isSafeInteger(due)||due<=0){const order=await read(store,'checkout/orders/'+project.id+'.json');if(order&&(!order.enquiry_id||order.enquiry_id===project.id)&&Number.isSafeInteger(order.amount)&&order.amount>0){due=order.amount;source='authoritative_customer_order';}}
 if(!Number.isSafeInteger(due)||due<=0)blockers.push('Authoritative agreed project value is not recorded.');
 const ledger=await rows(store,'referrals/ledger/','enquiry_id',project.id);let received=0,unknown=false;
 for(const entry of ledger.filter(verified)){let gross=entry.gross_pence;if(!Number.isSafeInteger(gross)&&entry.verified_by==='revolut_completed_order'){const invoices=await rows(store,'checkout/invoices/','provider_id',entry.payment_reference);if(invoices.length===1)gross=entry.type==='refund'?-invoices[0].amount:invoices[0].amount;}
 if(!Number.isSafeInteger(gross)||entry.type==='payment'&&gross<=0||entry.type==='refund'&&gross>=0){unknown=true;continue;}received+=gross;}
 if(unknown)blockers.push('Verified gross customer receipt/refund evidence is incomplete; net eligible value is not treated as gross settlement.');
 if(!ledger.some(e=>e.type==='payment'&&verified(e)))blockers.push('No verified customer receipt is recorded.');
 if(Number.isSafeInteger(due)&&received<due)blockers.push('Full customer payment has not been received in cleared funds.');
 if(project.progress?.stage==='disputed'||project.sales?.dispute?.status==='open'||project.payment_dispute?.status==='open')blockers.push('An unresolved payment or project dispute remains.');
 return {complete:blockers.length===0,project_value_pence:Number.isSafeInteger(due)?due:null,verified_gross_received_pence:received,value_source:source,blockers};
}
export const targetedRecords=rows;
