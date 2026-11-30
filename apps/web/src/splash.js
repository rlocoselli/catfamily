// Independent bootstrap: the skip control works even if the main module fails.
const splash=document.getElementById('splash');
const chrome=()=>document.querySelectorAll('body > header, body > main, body > nav');
let dismissed=false;
export function splashCopy(t){
 for(const[key,id]of [['splashTagline','splashTagline'],['splashLoading','splashLoading'],['splashContinue','splashSkip']]){const node=document.getElementById(id);if(node)node.textContent=t(key);}
 document.body.classList.add('splash-settings-ready');
}
export function dismissSplash(){
 if(dismissed)return;dismissed=true;
 chrome().forEach(n=>n.inert=false);document.body.classList.remove('app-booting');
 if(!splash)return;const moveFocus=splash.contains(document.activeElement);
 splash.inert=true;splash.setAttribute('aria-hidden','true');splash.classList.add('splash-leaving');
 if(moveFocus)document.getElementById('main')?.focus({preventScroll:true});
 const remove=()=>splash.remove();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)remove();
 else{splash.addEventListener('transitionend',e=>{if(e.target===splash)remove();});setTimeout(remove,450);}
}
document.getElementById('splashSkip')?.addEventListener('click',dismissSplash);
