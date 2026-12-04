import {effectivePermissions} from './partner-policy.js';
export const TRAINING_PERMISSIONS=['training_lead_generation','training_social_media','training_warm_leads','training_full_sales'];
export const TRAINING_DEFAULTS={lead_introduction:['training_lead_generation'],bt38_warm_lead:['training_warm_leads'],full_sales:[...TRAINING_PERMISSIONS]};
export function learningSections(access){
 const a=access.application;if(!a||!['approved','awaiting_terms_acceptance'].includes(a.status)||a.account_status==='suspended')return [];
 const technicalOnly=!(access.activeAgreements||[]).length&&(a.approved_partnership_types||[]).some(t=>['technical_development','agency_collaboration'].includes(t));const sections=new Set(technicalOnly?[]:['products','partner_faq']);
 for(const g of access.activeAgreements||[]){const rights=effectivePermissions(a,g.model,[g]),explicit=rights.filter(k=>TRAINING_PERMISSIONS.includes(k)),snapshot=g.permissions_snapshot||a.accepted_permission_baseline?.[g.model]||[];const flags=snapshot.some(k=>TRAINING_PERMISSIONS.includes(k))?explicit:(TRAINING_DEFAULTS[g.model]||[]);
 for(const flag of flags){if(flag==='training_lead_generation'){sections.add('cold_calling');sections.add('objections');}if(flag==='training_social_media'){sections.add('social_training');sections.add('prompts');sections.add('profile_guidance');}if(flag==='training_warm_leads')sections.add('warm_leads');if(flag==='training_full_sales'){sections.add('full_sales');sections.add('objections');}}
 }
 return [...sections];
}
