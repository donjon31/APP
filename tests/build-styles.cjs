// Deterministic CSS bundle: one stylesheet request, original component sources retained.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const sources=['theme','identity','organization','history','library','day-food','smooth','matchday','clarity','everyday','meal-shopping','oct17','layout','unslop'];
const css=sources.map(name=>'/* '+name+' */\n'+fs.readFileSync(path.join(root,name+'.css'),'utf8')).join('\n');
fs.writeFileSync(path.join(root,'app.css'),css);
