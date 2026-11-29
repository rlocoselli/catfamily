import {randomBytes} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
let text;try{text=await readFile('.env','utf8');}catch(e){if(e.code!=='ENOENT')throw e;text='';}
if(!/^POSTGRES_PASSWORD=.+$/m.test(text)){
 if(/^POSTGRES_PASSWORD=/m.test(text))throw Error('Set a non-empty POSTGRES_PASSWORD in .env');
 await writeFile('.env',text+`\nPOSTGRES_PASSWORD=${randomBytes(32).toString('hex')}\n`,{mode:0o600});
 console.log('Created database password in ignored .env; keep this file for future deployments.');
}else console.log('Existing database password preserved.');
