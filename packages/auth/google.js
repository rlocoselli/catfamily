let sdk;
export function loadGoogleIdentity(){
 if(window.google?.accounts?.id)return Promise.resolve(window.google.accounts.id);
 return sdk??=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;script.referrerPolicy='strict-origin-when-cross-origin';
  const timer=setTimeout(()=>{script.remove();sdk=null;reject(Error('googleUnavailable'));},12000);
  script.onload=()=>{clearTimeout(timer);if(window.google?.accounts?.id)resolve(window.google.accounts.id);else{sdk=null;reject(Error('googleUnavailable'));}};
  script.onerror=()=>{clearTimeout(timer);script.remove();sdk=null;reject(Error('googleUnavailable'));};document.head.append(script);
 });
}
export async function mountGoogleButton({element,clientId,nonce,locale,onCredential}){
 const identity=await loadGoogleIdentity();if(!element.isConnected)return;
 identity.initialize({client_id:clientId,nonce,auto_select:false,ux_mode:'popup',callback:response=>{if(typeof response.credential==='string'&&element.isConnected)void onCredential(response.credential);}});
 identity.renderButton(element,{type:'standard',theme:'outline',size:'large',text:'continue_with',shape:'pill',width:Math.min(280,Math.max(200,element.parentElement?.clientWidth||280)),locale});
}
