import {PDFDocument,rgb} from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import {reportRows,reportTitle,reportFormat} from './export.js';
// Generated locally: no records or attachments are uploaded to produce a PDF.
export async function reportPDF(report,lang,{fontBytes,readImage}={}){
 const pdf=await PDFDocument.create();pdf.registerFontkit(fontkit);
 const bytes=fontBytes||await fetch(new URL('../../assets/fonts/DejaVuSans.ttf',document.baseURI)).then(r=>{if(!r.ok)throw Error('pdf_font');return r.arrayBuffer();});
 const font=await pdf.embedFont(bytes,{subset:true}),chars=new Set(font.getCharacterSet());
 const clean=s=>Array.from(String(s??'')).map(c=>chars.has(c.codePointAt(0))?c:'\uFFFD').join('');
 const {t,date,value}=reportFormat(lang);let page,y;const pages=[];
 const newPage=()=>{page=pdf.addPage([595.28,841.89]);pages.push(page);y=792;};newPage();
 const text=(raw,size=10)=>{const source=clean(raw).replace(/\r/g,'');for(const paragraph of source.split('\n')){let line='';for(const c of paragraph){if(font.widthOfTextAtSize(line+c,size)>495){if(y<55)newPage();page.drawText(line,{x:50,y,size,font,color:rgb(.15,.22,.18)});y-=size*1.5;line='';}line+=c;}if(y<55)newPage();page.drawText(line,{x:50,y,size,font,color:rgb(.15,.22,.18)});y-=size*1.5;}y-=5;};
 const image=async m=>{try{let raw=m.data;if(m.type==='image/webp'){if(!readImage)return;raw=await readImage(m);}const img=raw.startsWith('data:image/png')?await pdf.embedPng(raw):await pdf.embedJpg(raw),scale=Math.min(495/img.width,220/img.height,1),w=img.width*scale,h=img.height*scale;if(y-h<55)newPage();page.drawImage(img,{x:50,y:y-h,width:w,height:h});y-=h+12;}catch{text(m.name+' · '+t('pdfImageUnavailable'));}};
 text('CatFamily · AUDELA Apps',10);text(reportTitle(report,lang),20);text(report.pet.name,16);text(date(report.start)+' – '+date(report.end));text(report.pet.breed);if(report.pet.birth)text(t('birth')+': '+date(report.pet.birth));if(report.pet.photo)await image(report.pet.photo);
 if(report.includeNotes&&report.pet.profile)for(const[k,v]of Object.entries(report.pet.profile))if(v)text(t('pet_'+k)+': '+v);
 if(report.pet.notes)text(report.pet.notes);
 text(t('reportOwnerNotice'));text(t('separateCurrencies'));
 for(const[k,v]of Object.entries(report.measures))if(v!==null)text(t(k)+': '+value(v,k));
 for(const row of reportRows(report,lang)){text(row.date+' · '+row.type,9);text(row.title,12);text(row.value);if(row.notes)text(row.notes);}
 if(report.includeMedia)for(const r of report.records.filter(r=>r.attachments?.length)){text(r.title,12);for(const m of r.attachments){text(m.name);if(m.type==='application/pdf'){// Explicitly selected PDFs are attached as files, not interpreted or executed.
  const data=Uint8Array.from(atob(m.data.split(',')[1]),c=>c.charCodeAt(0));await pdf.attach(data,`${r.id}-${m.name}`,{mimeType:'application/pdf',description:r.title});
 }else await image(m);}}
 pages.forEach((p,i)=>p.drawText(`${i+1} / ${pages.length}`,{x:500,y:25,size:9,font}));
 pdf.setTitle(reportTitle(report,lang));pdf.setProducer('CatFamily');return pdf.save();
}
export async function pngForPDF(m){const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=m.data;});const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);return c.toDataURL('image/png');}
