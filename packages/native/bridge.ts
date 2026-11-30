import {createApp,h} from 'vue';
import {Capacitor} from '@capacitor/core';
import {Filesystem,Directory} from '@capacitor/filesystem';
import {Share} from '@capacitor/share';
import {LocalNotifications} from '@capacitor/local-notifications';
import {NATIVE_NOTIFICATIONS_VERIFIED,synchronizeNotifications} from '../notifications/plan.js';
export const native=()=>Capacitor.isNativePlatform();
export function mountNativeStatus(root:HTMLElement,t:(key:string)=>string){
 const app=createApp({render:()=>h('section',{class:'card'},[h('h2',t('nativeStatus')),h('p',t('nativeLocalOnly')),h('p',t(NATIVE_NOTIFICATIONS_VERIFIED?'nativePermission':'nativeUnverified'))])});app.mount(root);return ()=>app.unmount();
}
export async function shareNativeFile(name:string,blob:Blob){
 const data=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(blob);});
 const file=await Filesystem.writeFile({path:name.replace(/[^a-zA-Z0-9._-]/g,'_'),data,directory:Directory.Cache});await Share.share({files:[file.uri]});
}
export const syncNative=(state:unknown)=>synchronizeNotifications(LocalNotifications,state);
