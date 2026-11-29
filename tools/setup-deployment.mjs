import {randomBytes} from 'node:crypto';
import {readFile,writeFile,chmod} from 'node:fs/promises';
let text;try{text=await readFile('.env','utf8');}catch(e){if(e.code!=='ENOENT')throw e;text='';}
let changed=false;
for(const name of ['POSTGRES_PASSWORD','CATFAMILY_DB_PASSWORD']){
 if(new RegExp(`^${name}=.+$`,'m').test(text))continue;
 if(new RegExp(`^${name}=`,'m').test(text))throw Error(`Set a non-empty ${name} in .env`);
 text+=`\n${name}=${randomBytes(32).toString('hex')}\n`;changed=true;
}
if(changed){await writeFile('.env',text,{mode:0o600});await chmod('.env',0o600);console.log('Created database credentials in ignored .env; existing credentials preserved.');}
else console.log('Existing database credentials preserved.');
