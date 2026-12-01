"""Run from repo root: python tests/browser_smoke.py (requires playwright and Chromium)."""
from pathlib import Path
import subprocess, sys, time, urllib.request, json, tempfile, os
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
port=8765
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
url=f'http://127.0.0.1:{port}/apps/web/'
try:
    for _ in range(50):
        try: urllib.request.urlopen(url,timeout=.2);break
        except OSError: time.sleep(.1)
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox'])
        context=browser.new_context(viewport={'width':360,'height':780},accept_downloads=True)
        page=context.new_page(); errors=[];page.on('pageerror',lambda e: errors.append(str(e)));page.on('dialog',lambda d:d.accept())
        page.goto(url);page.get_by_role('button',name='Cadastrar gato').click();page.locator('[name=name]').fill('Miko');page.locator('[name=breed]').fill('Europeu');page.get_by_role('button',name='Salvar').click();page.get_by_role('heading',name='Miko',exact=True).wait_for();print('PASS create cat')
        page.get_by_role('button',name='Adicionar',exact=True).first.click();page.get_by_role('button',name='Peso',exact=True).click();page.locator('[name=title]').fill('Pesagem');page.locator('[name=value]').fill('4.2');page.get_by_role('button',name='Salvar').click();page.locator('dialog').wait_for(state='hidden');page.get_by_role('button',name='Início').click();page.get_by_text('4,2 kg',exact=True).wait_for();print('PASS weight record')
        page.get_by_role('button',name='Nova tarefa').click();page.locator('[name=title]').fill('Medicamento teste');page.locator('[name=kind]').select_option('medication');page.locator('[name=notes]').fill('Conforme prescrição');page.get_by_role('button',name='Salvar').click();page.get_by_role('button',name='Concluir',exact=True).click();page.locator('#save').click();page.locator('dialog').wait_for(state='hidden');page.get_by_text('✓ Concluído',exact=True).wait_for();page.reload();page.get_by_text('✓ Concluído',exact=True).wait_for();print('PASS daily task and persistence')
        page.get_by_role('button',name='Estatísticas').click();page.locator('svg.chart').wait_for();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');print('PASS chart and 360px viewport')
        page.get_by_role('button',name='Perfil').click();page.locator('#lang').select_option('fr');page.get_by_role('heading',name='Mes chats').wait_for();page.locator('#lang').select_option('pt-BR');page.get_by_role('heading',name='Meus gatos').wait_for();print('PASS language switching')
        with page.expect_download() as d:page.get_by_role('button',name='Exportar backup JSON').click()
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'backup.json';d.value.save_as(path);data=json.loads(path.read_text());assert len(data['pets'])==len(data['records'])==len(data['completions'])==1
            page.locator('input[type=file]').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':b'{"version":0}'});page.get_by_role('status').get_by_text('Não foi possível concluir. Verifique os dados.').wait_for();page.get_by_role('heading',name='Miko',exact=True).wait_for();page.locator('input[type=file]').set_input_files(str(path));page.get_by_role('status').get_by_text('Salvo').wait_for();print('PASS backup download, invalid import rejection, valid restore')
        # Each tab owns its loaded revision; stale saves and stale restores must fail.
        other=context.new_page();other.goto(url)
        other.get_by_role('heading',name='Miko',exact=True).wait_for()
        before=other.evaluate("async () => { const r=await import('/packages/database/repository.js'); return await r.load(); }")
        page.evaluate("async () => { const r=await import('/packages/database/repository.js'); const s=await r.load(); s.pets[0].notes='saved in first tab'; await r.save(s); }")
        result=other.evaluate("""async (snapshot) => {
            const r=await import('/packages/database/repository.js');
            try { await r.save(snapshot); return 'unexpected success'; }
            catch(e) { return e.message; }
        }""",before)
        assert result=='write_conflict',result
        saved=other.evaluate("async () => { const r=await import('/packages/database/repository.js'); return await r.load(); }")
        assert saved['pets'][0]['notes']=='saved in first tab'
        assert saved['records']==before['records'] and saved['completions']==before['completions']
        other.close();page.reload();page.get_by_role('heading',name='Miko',exact=True).wait_for()
        print('PASS stale tab rejected without losing records or administrations')
        page.evaluate('navigator.serviceWorker.ready');page.wait_for_function('navigator.serviceWorker.controller !== null');context.set_offline(True);page.reload();page.get_by_role('heading',name='Miko',exact=True).wait_for();page.get_by_text('4,2 kg',exact=True).wait_for();print('PASS offline reload with retained data');assert not errors,errors
        browser.close()
finally:
    server.terminate();server.wait(timeout=5)
