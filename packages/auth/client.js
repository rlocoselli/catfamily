export async function authRequest(action,data){
 const response=await fetch(`/api/v1/auth/${action}`,{method:data?'POST':'GET',headers:data?{'Content-Type':'application/json','X-CatFamily-Request':'1'}:{},body:data?JSON.stringify(data):undefined,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(15000)});
 const result=await response.json().catch(()=>({}));if(!response.ok)throw Error(result.error==='invalid_key'?'invalidKey':result.error==='password_policy'?'passwordPolicy':result.error==='account_unavailable'?'accountUnavailable':result.error==='claim_conflict'?'claimConflict':response.status===401?'invalidCredentials':response.status===429?'tooManyAttempts':'serverUnavailable');return result;
}
