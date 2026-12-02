"""Owner-local upload signing; never print passwords or copy private keys into artifacts."""
import argparse,json,os,secrets,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('--create-key',action='store_true')
args=parser.parse_args()
private=Path(os.environ.get('CATFAMILY_SIGNING_DIR',str(Path.home()/'.local/share/catfamily/signing')))
jdk=Path(os.environ.get('JAVA_HOME','/mnt/storage/development-locoselli/catfamily-tools/jdk-21/jdk-21.0.13.1+2'))
key=private/'catfamily-upload.p12'
settings=private/'signing.json'
if args.create_key:
 if settings.exists() or key.exists():raise SystemExit('Existing signing material preserved. Re-run without --create-key.')
 private.mkdir(mode=0o700,exist_ok=True);private.chmod(0o700)
 password=secrets.token_urlsafe(48)
 fd=os.open(settings,os.O_WRONLY|os.O_CREAT|os.O_EXCL,0o600)
 with os.fdopen(fd,'w') as f:json.dump({'alias':'catfamily-upload','password':password},f)
 env={**os.environ,'CATFAMILY_KEYSTORE_PASSWORD':password}
 try:
  subprocess.run([str(jdk/'bin/keytool'),'-genkeypair','-keystore',str(key),'-storetype','PKCS12','-alias','catfamily-upload','-keyalg','RSA','-keysize','4096','-validity','10000','-dname','CN=CatFamily Upload, O=AUDELA Apps, L=Grenoble, C=FR','-storepass:env','CATFAMILY_KEYSTORE_PASSWORD','-keypass:env','CATFAMILY_KEYSTORE_PASSWORD'],check=True,env=env)
  key.chmod(0o600)
 except Exception:
  print('Key generation failed; inspect local signing files without overwriting existing material.')
  raise
if not key.exists() or not settings.exists():raise SystemExit('Owner upload key missing. Use --create-key only for a new app/upload identity.')
config=json.loads(settings.read_text())
env={**os.environ,'JAVA_HOME':str(jdk),'ANDROID_HOME':os.environ.get('ANDROID_HOME','/home/locoselli/Android/Sdk'),'GRADLE_USER_HOME':os.environ.get('GRADLE_USER_HOME','/mnt/storage/development-locoselli/gradle'),'CATFAMILY_UPLOAD_STORE_FILE':str(key),'CATFAMILY_UPLOAD_STORE_PASSWORD':config['password'],'CATFAMILY_UPLOAD_KEY_PASSWORD':config['password'],'CATFAMILY_UPLOAD_KEY_ALIAS':config['alias']}
subprocess.run([str(root/'android/gradlew'),'-p',str(root/'android'),':app:bundleRelease',':app:assembleRelease','--no-daemon','--offline','--console=plain'],cwd=root,env=env,check=True)
print('Signed release build completed. Private signing material stays outside the workspace in the owner signing directory; back it up securely with the owner.')
