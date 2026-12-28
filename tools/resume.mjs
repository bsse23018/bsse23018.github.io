// Makes the resume PDF from design-previews/resume/resume.html with Google Chrome.
// node tools/resume.mjs            writes a draft next to the page
// node tools/resume.mjs publish    writes public/resume.pdf, the file the site offers
import {execFileSync} from 'node:child_process';import {mkdtempSync,rmSync} from 'node:fs';import {tmpdir} from 'node:os';import {join,resolve} from 'node:path';import {pathToFileURL,fileURLToPath} from 'node:url';
const root=resolve(fileURLToPath(import.meta.url),'../..'),out=join(root,process.argv[2]==='publish'?'public/resume.pdf':'design-previews/resume/resume-draft.pdf'),profile=mkdtempSync(join(tmpdir(),'resume-'));
try{execFileSync(process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-pdf-header-footer','--user-data-dir='+profile,'--print-to-pdf='+out,pathToFileURL(join(root,'design-previews/resume/resume.html')).href],{stdio:'ignore',timeout:60000});console.log(out)}
finally{try{rmSync(profile,{recursive:true,force:true,maxRetries:5,retryDelay:300})}catch{}}
