export const CARE_FIELDS=['product','prescribedDose','route','veterinarian','batch','nextDate'];
export function validCare(c){
 return c&&typeof c==='object'&&!Array.isArray(c)&&Object.entries(c).every(([k,v])=>CARE_FIELDS.includes(k)&&typeof v==='string'&&v.length<=(k==='prescribedDose'?1000:160))&&(!c.nextDate||/^\d{4}-\d{2}-\d{2}$/.test(c.nextDate)&&!isNaN(Date.parse(c.nextDate+'T12:00:00Z'))&&new Date(c.nextDate+'T12:00:00Z').toISOString().slice(0,10)===c.nextDate);
}
