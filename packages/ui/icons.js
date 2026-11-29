// Small local SVG set: no network requests, consistent strokes at every size.
const paths={
 paw:'M8 14c-2 2-3 3-2 5s4 1 6 1 5 1 6-1 0-3-2-5c-2-3-6-3-8 0ZM8 7a2 3 0 1 1-4 0 2 3 0 0 1 4 0ZM14 5a2 3 0 1 1-4 0 2 3 0 0 1 4 0ZM20 7a2 3 0 1 1-4 0 2 3 0 0 1 4 0Z',
 sparkle:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z',
 home:'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9',
 care:'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8',
 add:'M12 5v14M5 12h14',stats:'M4 20V10M12 20V4M20 20v-8',
 profile:'M20 21a8 8 0 0 0-16 0M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 food:'M3 12h18a9 9 0 0 1-18 0ZM7 8V4M12 8V3M17 8V4',
 water:'M12 2S4 10 4 15a8 8 0 0 0 16 0c0-5-8-13-8-13ZM8 15a4 4 0 0 0 4 4',
 litter:'M3 9h18l-2 12H5L3 9ZM7 5h1M12 3h1M17 5h1',
 weight:'M6 4h12l3 17H3L6 4ZM9 9a3 3 0 0 1 6 0M12 9l1-2',
 health:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z',
 vaccine:'m14 3 7 7M17 6 6 17M5 14l5 5M3 21l3-4M9 7l8 8M12 4l8 8',
 medication:'m9 4-5 5a6 6 0 0 0 8 8l5-5a6 6 0 0 0-8-8ZM7 7l10 10',
 grooming:'m6 3 15 15M3 6l15 15M5 8l3-3M8 11l3-3M11 14l3-3',
 behavior:'M8 14s1 3 4 3 4-3 4-3M8 8h.01M16 8h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 expense:'M18 5H9a4 4 0 0 0 0 8h6a4 4 0 0 1 0 8H6M12 2v22',
 appointment:'M3 6h18v15H3V6ZM7 3v6M17 3v6M3 11h18M7 15h3M14 15h3',
 check:'m5 12 4 4L19 6',arrow:'M4 12h16m-6-6 6 6-6 6',
 shield:'M12 2 3 6v6c0 5 9 10 9 10s9-5 9-10V6L12 2Zm-4 10 3 3 5-6',
 search:'M21 21l-6-6M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0',
 clock:'M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
};
export function icon(name,cls=''){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:`icon ${cls}`}))svg.setAttribute(k,v);
 const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[name]||paths.care);svg.append(path);return svg;
}
