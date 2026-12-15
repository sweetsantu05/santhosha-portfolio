import {chromium} from 'playwright'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const result={states:[],scroll:[],errors:[],passed:false}
const texts=['curious?','that tickles.','who turned off the lights?','i was out walking when i took that.']
const reference=JSON.parse(fs.readFileSync('docs/fix06/reference.json','utf8'))
try{
 for(const theme of ['dark','light'])for(const width of [1440,390])for(const route of ['/','/about']){
  const p=await browser.newPage({viewport:{width,height:1000},deviceScaleFactor:1})
  p.on('pageerror',e=>result.errors.push(e.message))
  await p.addInitScript(theme=>localStorage.setItem('santhosha-theme',theme),theme)
  await p.goto('http://127.0.0.1:5173'+route,{waitUntil:'networkidle'})
  if(route==='/')await p.waitForSelector('.goldfish-media[data-painting-phase="live"]')
  else await p.waitForTimeout(900)
  for(const placement of route==='/'?['home','footer']:['about']){
   if(placement==='footer'){await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(3300)}
   for(const text of texts){
    await p.evaluate(({placement,text})=>window.dispatchEvent(new CustomEvent('portfolio:avatar-speech',{detail:{target:placement==='footer'?'footer':'profile',message:text,expression:'surprised',priority:99,durationMs:6000}})),{placement,text})
    const selector=`[data-speech-placement="${placement}"]`
    await p.waitForTimeout(150)
    const partial=await p.locator(selector+' > [aria-hidden=true]').textContent()
    const initial=await p.locator(selector).evaluate(n=>{const a=n.parentElement,s=getComputedStyle(a);return {left:a.offsetLeft,right:a.offsetLeft+a.offsetWidth,top:a.offsetTop,bottom:parseFloat(s.bottom)}})
    assert(partial.length>0&&partial.length<text.length,'progressive typing '+placement)
    await p.waitForFunction(({selector,text})=>document.querySelector(selector+' > [aria-hidden=true]')?.textContent===text,{selector,text})
    await p.waitForTimeout(180)
    const data=await p.locator(selector).evaluate(n=>{
     const a=n.parentElement,c=a.parentElement,s=getComputedStyle(n),as=getComputedStyle(a),matrix=new DOMMatrixReadOnly(s.transform)
     return {text:n.querySelector('[aria-hidden=true]').textContent,rect:n.getBoundingClientRect().toJSON(),character:c.getBoundingClientRect().toJSON(),rawWidth:n.offsetWidth,rawHeight:n.offsetHeight,position:{left:a.offsetLeft,right:a.offsetLeft+a.offsetWidth,top:a.offsetTop,bottom:parseFloat(as.bottom)},fontSize:s.fontSize,lineHeight:s.lineHeight,padding:s.padding,radii:s.borderRadius,border:s.border,angle:Math.atan2(matrix.b,matrix.a)*180/Math.PI,origin:s.transformOrigin,bg:s.backgroundColor,shadow:s.boxShadow,overflow:document.documentElement.scrollWidth>innerWidth,visible:n.checkVisibility(),opacity:s.opacity}
    })
    result.states.push({theme,width,route,placement,...data})
    assert.equal(data.fontSize,'15px');assert.equal(data.lineHeight,'19.5px');assert.equal(data.padding,'5px 12px 6px')
    assert.equal(data.shadow,'none');assert.equal(data.overflow,false);assert(data.visible)
    assert(Math.abs(data.angle-(placement==='footer'?-3:2))<.02)
    assert(data.rect.left>=3&&data.rect.right<=width-3,'viewport containment '+JSON.stringify(data.rect))
    const expected=placement==='home'?'16px 16px 16px 4px':placement==='about'?'16px 16px 4px 16px':'18px 18px 5px 18px'
    // Computed CSS serializes equivalent four-corner values to the shortest form.
    assert.equal(data.radii,placement==='home'?expected:placement==='about'?'16px 16px 4px':'18px 18px 5px')
    assert.equal(data.bg,theme==='dark'?'rgb(17, 17, 17)':'rgb(255, 255, 255)')
    assert.equal(placement==='home'?data.position.left:data.position.right,placement==='home'?initial.left:initial.right,'typing moved horizontal anchor')
    assert.equal(placement==='footer'?data.position.top:data.position.bottom,placement==='footer'?initial.top:initial.bottom,'typing moved vertical anchor')
    const ref=reference.find(r=>r.width===width&&r.placement===placement&&r.text===text)
    if(ref&&width===1440)assert(Math.abs(data.rect.width-ref.rect.width)<1.5,'reference width mismatch')
    if(text==='curious?')assert(data.rawHeight<35,'short message should be compact')
    if(width===1440)assert(data.rawHeight<35,'desktop text wrapped prematurely')
    await p.screenshot({path:`docs/fix06/after-${placement}-${width}-${theme}-${texts.indexOf(text)+1}.png`})
    if(text.startsWith('who'))await p.screenshot({path:`docs/fix06/after-${placement}-${width}-${theme}.png`})
    if(text===texts.at(-1)){
     const before=await p.locator(selector).boundingBox(),oldY=await p.evaluate(()=>scrollY)
     await p.evaluate(y=>scrollTo(0,y+60),placement==='footer'?oldY-120:oldY)
     await p.waitForTimeout(100)
     const after=await p.locator(selector).boundingBox(),newY=await p.evaluate(()=>scrollY)
     assert(Math.abs((after.y-before.y)+(newY-oldY))<1,'bubble detached while scrolling')
     result.scroll.push({width,theme,placement,scrollDelta:newY-oldY,bubbleDelta:after.y-before.y})
     await p.evaluate(y=>scrollTo(0,y),oldY)
    }
   }
   console.log('PASS',theme,width,placement)
  }
  await p.close()
 }
 assert.deepEqual(result.errors,[]);result.passed=true
 console.log('PASS',result.states.length,'dialogue states; stable anchors, reference dimensions, themes and scroll')
}finally{fs.writeFileSync('docs/fix06/results.json',JSON.stringify(result,null,2));await browser.close()}
