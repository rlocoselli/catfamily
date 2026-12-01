"""Render complete static, offline privacy notices from six-language copy."""
import json
from html import escape
from pathlib import Path
root=Path(__file__).resolve().parents[1]
content=json.loads((root/'docs/legal/privacy-content.json').read_text())
labels={
'pt-BR':['Política de Privacidade','Minuta em revisão','Atualizada em 1 de dezembro de 2026. A identificação legal completa, a hospedagem e os prazos do servidor ainda precisam de confirmação. Este texto não representa certificação de conformidade.','Voltar ao CatFamily','Nesta página','Contato de privacidade','Fontes oficiais'],
'fr':['Politique de confidentialité','Projet en cours de révision','Mise à jour le 1er décembre 2026. Identité légale complète, hébergement et durées serveur restent à confirmer. Ce texte ne constitue pas une certification de conformité.','Retour à CatFamily','Sur cette page','Contact confidentialité','Sources officielles'],
'en':['Privacy Policy','Draft under review','Updated 1 December 2026. Full legal identity, hosting details and server retention periods still require confirmation. This text is not a compliance certification.','Back to CatFamily','On this page','Privacy contact','Official sources'],
'es':['Política de privacidad','Borrador en revisión','Actualizada el 1 de diciembre de 2026. Faltan por confirmar identidad legal completa, alojamiento y plazos del servidor. Este texto no certifica cumplimiento.','Volver a CatFamily','En esta página','Contacto de privacidad','Fuentes oficiales'],
'it':['Informativa sulla privacy','Bozza in revisione','Aggiornata il 1 dicembre 2026. Identità legale completa, hosting e durate server devono ancora essere confermati. Il testo non certifica conformità.','Torna a CatFamily','In questa pagina','Contatto privacy','Fonti ufficiali'],
'de':['Datenschutzerklärung','Entwurf in Prüfung','Stand 1. Dezember 2026. Vollständige rechtliche Identität, Hosting und Serverfristen sind noch zu bestätigen. Dieser Text ist keine Konformitätsbescheinigung.','Zurück zu CatFamily','Auf dieser Seite','Datenschutzkontakt','Amtliche Quellen']}
names={'pt-BR':'Português','fr':'Français','en':'English','es':'Español','it':'Italiano','de':'Deutsch'}
filename=lambda lang:'privacy'+('' if lang=='pt-BR' else '-'+lang)+'.html'
for lang,sections in content.items():
 title,draft,status,back,toc,contact,sources=labels[lang]
 languageLabel={'pt-BR':'Idioma','fr':'Langue','en':'Language','es':'Idioma','it':'Lingua','de':'Sprache'}[lang]
 nav=' '.join(f'<a href="{filename(code)}" lang="{code}" hreflang="{code}"'+(' aria-current="page"' if code==lang else '')+'>'+name+'</a>' for code,name in names.items())
 links=''.join(f'<li><a href="#section-{i}">{escape(s["title"])}</a></li>' for i,s in enumerate(sections,1))
 body=''.join(f'<section id="section-{i}"><h2>{i}. {escape(s["title"])}</h2><p>{escape(s["text"])}</p></section>' for i,s in enumerate(sections,1))
 html=f'''<!doctype html>
<html lang="{lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="color-scheme" content="light dark"><title>{escape(title)} — CatFamily</title><link rel="stylesheet" href="./src/privacy.css"></head>
<body><header><a href="./">← {back}</a><span>CatFamily · AUDELA Apps</span></header><main><nav aria-label="{languageLabel}">{nav}</nav><h1>{title}</h1><aside role="note"><strong>{draft}</strong><p>{status}</p></aside><p><strong>{contact}:</strong> <a href="mailto:admin@audeladedonnees.fr">admin@audeladedonnees.fr</a></p><details><summary>{toc}</summary><ol>{links}</ol></details>{body}<footer><h2>{sources}</h2><ul><li><a href="https://www.cnil.fr/fr/conformite-rgpd-information-des-personnes-et-transparence">CNIL · RGPD</a></li><li><a href="https://eur-lex.europa.eu/eli/reg/2016/679">RGPD / GDPR · UE</a></li><li><a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm">LGPD · Brasil</a></li><li><a href="https://www.gov.br/anpd/pt-br/assuntos/titular-de-dados/direito-dos-titulares">ANPD</a></li><li><a href="https://support.google.com/googleplay/android-developer/answer/10144311">Google Play · User Data</a></li></ul><p>2026-12-01 · <a href="./">{back}</a></p></footer></main></body></html>'''
 (root/'apps/web'/filename(lang)).write_text(html+'\n')
 markdown='# '+title+' — CatFamily\n\n**'+draft+'**\n\n'+status+'\n\n'+'\n\n'.join('## '+s['title']+'\n\n'+s['text'] for s in sections)
 (root/'docs/legal'/('PRIVACY-'+lang+'.md')).write_text(markdown+'\n')
print('Rendered six complete static privacy notices and Markdown review copies.')
