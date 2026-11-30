export async function familyRequest(userId,path='',data){
 const response=await fetch('/api/v1/family'+(path?'/'+path:''),{method:data?'POST':'GET',headers:{'X-CatFamily-Account':userId,...(data?{'Content-Type':'application/json','X-CatFamily-Request':'1'}:{})},credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000),body:data?JSON.stringify(data):undefined});
 const result=await response.json().catch(()=>({}));if(!response.ok)throw Error(response.status===409?'familyConflict':response.status===403?'familyForbidden':response.status===401?'invalidCredentials':result.error==='invalid_invite'?'invalidInvite':'serverUnavailable');return result;
}
