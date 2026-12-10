import {readFile,writeFile} from 'node:fs/promises'
const geom=JSON.parse(await readFile('docs/phase8/about-responsive-geometry.json','utf8'))
const matrixPath='docs/phase8/visual-qa/matrix/differences/measurements.json'
const matrix=JSON.parse(await readFile(matrixPath,'utf8'))
for(const d of geom.results.filter(x=>x.side==='diff')){const m=matrix.measurements.find(x=>x.id===d.id);if(!m)throw new Error(`Missing matrix row ${d.id}`);m.width=d.width;m.height=d.height;m.changedPixelsOver24=d.changedPixelsOver24;m.changedPixelRatio=d.changedPixelRatio;m.meanAbsoluteRgbError=d.meanAbsoluteRgbError;m.recapturedAt=geom.capturedAt}
matrix.capturedAt=geom.capturedAt
await writeFile(matrixPath,JSON.stringify(matrix,null,2))
const capturePath='docs/phase8/visual-qa/matrix/capture-results.json';const capture=JSON.parse(await readFile(capturePath,'utf8'))
for(const r of geom.results.filter(x=>x.side==='reference'||x.side==='local')){const c=capture.results.find(x=>x.id===r.id&&x.side===r.side);if(c){c.recapturedAt=geom.capturedAt;c.heading=r.heading;c.h1Rect=r.h1;c.divider=r.divider;c.portrait=r.portrait;c.story=r.story;c.scrollWidth=r.scrollWidth}}
capture.capturedAt=geom.capturedAt;capture.aboutCorrectionRecapture='About was refreshed in both themes at 390x844, 768x1024 and 1440x900 after the mobile heading correction; reference dark theme used its public theme button.'
await writeFile(capturePath,JSON.stringify(capture,null,2))
const vals=matrix.measurements.filter(x=>x.viewport==='1440x900').map(x=>x.changedPixelRatio).sort((a,b)=>a-b),all=matrix.measurements.map(x=>x.changedPixelRatio).sort((a,b)=>a-b);const median=a=>a.length%2?a[(a.length-1)/2]:(a[a.length/2-1]+a[a.length/2])/2
console.log(JSON.stringify({desktop:{min:vals[0],median:median(vals),max:vals.at(-1)},all:{min:all[0],median:median(all),max:all.at(-1)}},null,2))

