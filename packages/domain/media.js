// Embedded, bounded media keeps offline snapshots and JSON restore atomic.
export const MAX_IMAGE_BYTES=256*1024;
export const MAX_DOCUMENT_BYTES=1024*1024;
export const MAX_MEDIA_CHARS=8*1024*1024;
export function validMedia(m,{photo=false}={}){
 if(!m||typeof m.name!=='string'||!m.name.trim()||m.name.length>160||typeof m.data!=='string')return false;
 const image=m.type==='image/webp'||m.type==='image/jpeg'||m.type==='image/png';
 if(!image&&(photo||m.type!=='application/pdf'))return false;
 const prefix=`data:${m.type};base64,`;if(!m.data.startsWith(prefix))return false;
 const raw=m.data.slice(prefix.length),max=image?MAX_IMAGE_BYTES:MAX_DOCUMENT_BYTES;
 if(!raw.length||raw.length%4||raw.length>Math.ceil(max/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(raw))return false;
 // Header checks reject mislabeled SVG/HTML and arbitrary text on import.
 const head=atob(raw.slice(0,Math.min(48,raw.length)));
 return m.type==='image/png'?head.startsWith('\x89PNG\r\n\x1a\n'):m.type==='image/jpeg'?head.startsWith('\xff\xd8\xff'):m.type==='image/webp'?head.startsWith('RIFF')&&head.slice(8,12)==='WEBP':head.startsWith('%PDF-');
}
export function validateStateMedia(s){
 let total=0;
 for(const p of s.pets){if(p.photo!==undefined){if(!validMedia(p.photo,{photo:true}))throw Error('invalid_backup');total+=p.photo.data.length;}}
 for(const r of s.records){if(r.attachments!==undefined){if(!Array.isArray(r.attachments)||r.attachments.length>3)throw Error('invalid_backup');for(const m of r.attachments){if(!validMedia(m))throw Error('invalid_backup');total+=m.data.length;}}}
 if(total>MAX_MEDIA_CHARS)throw Error('media_limit');
}
