import {validMedia,MAX_DOCUMENT_BYTES,MAX_IMAGE_BYTES} from '../domain/media.js';
const read=file=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
export async function prepareMedia(file,{photo=false}={}){
 if(!file||file.size>10*1024*1024)throw Error('mediaInvalid');
 if(file.type==='application/pdf'&&!photo){
  if(file.size>MAX_DOCUMENT_BYTES)throw Error('mediaInvalid');
  const m={name:file.name.slice(0,160),type:file.type,data:await read(file)};if(!validMedia(m))throw Error('mediaInvalid');return m;
 }
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('mediaInvalid');
 // Decode and re-encode instead of retaining EXIF/GPS metadata or animated input.
 const source=URL.createObjectURL(file),image=new Image();
 try{
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=reject;image.src=source;});
  if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>40000000)throw Error('mediaInvalid');
  const scale=Math.min(1,(photo?640:1400)/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
  let data;for(const q of [.82,.65,.45]){data=canvas.toDataURL('image/webp',q);if(data.length<MAX_IMAGE_BYTES*4/3)break;}
  const m={name:file.name.replace(/\.[^.]+$/,'').slice(0,150)+'.webp',type:'image/webp',data};
  if(!validMedia(m,{photo:true}))throw Error('mediaInvalid');return m;
 }finally{URL.revokeObjectURL(source);}
}
export function mediaBlob(m){
 if(!validMedia(m))throw Error('mediaInvalid');const raw=atob(m.data.split(',')[1]),bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));return new Blob([bytes],{type:m.type});
}
