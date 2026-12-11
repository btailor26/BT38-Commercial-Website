// Run every independent browser suite and retain all failures; any failure blocks deployment.
import {spawnSync} from 'node:child_process';
let failed=false;
for(const file of ['check-public-cache-ui.mjs','check-mobile-carousel.mjs','check-pricing-extension-ui.mjs','check-partnership-alignment-ui.mjs','check-partnership-extension-ui.mjs','check-partner-ui.mjs','check-account-ui.mjs','check-managed-resources-ui.mjs']){
 const result=spawnSync(process.execPath,['scripts/'+file],{stdio:'inherit'});
 if(result.status!==0)failed=true;
}
if(failed)process.exit(1);
