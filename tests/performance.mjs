import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser = await chromium.launch({channel:'chrome'})
try{
console.log('Headless Chrome',browser.version(),process.platform,process.arch)
for(const width of [1440,390]){
 const page=await browser.newPage({viewport:{width,height:width===390?844:900},hasTouch:true})
 const session=await page.context().newCDPSession(page)
 await page.goto(process.env.URL||'http://127.0.0.1:3030/')
 await page.waitForLoadState('networkidle')
 await page.locator('canvas').waitFor()
 const box=await page.locator('canvas').boundingBox()
 const x=Math.round(box.x+box.width*.5),y=Math.round(box.y+box.height*.72)
 async function gesture(dx,dy){
   const touch=(type,i)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:Math.round(x+dx*i/24),y:Math.round(y+dy*i/24)}]})
   await touch('touchStart',0)
   for(let i=1;i<=24;i++){await touch('touchMove',i)}
   await touch('touchEnd',24)
 }
 const results=[]
 for(let i=0;i<3;i++){
   await page.evaluate(()=>window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*.6/6.36))
   await page.waitForTimeout(300)
   const start=await page.evaluate(()=>scrollY)
   await gesture(0,-150)
   await page.waitForTimeout(400)
   assert.ok(await page.evaluate(()=>scrollY)>start)
   await page.evaluate(()=>window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*.6/6.36))
   await page.waitForTimeout(300)
   await page.evaluate(()=>{
     window.framesDuringDrag=[]
     window.raf=requestAnimationFrame(function tick(t){window.framesDuringDrag.push(t);window.raf=requestAnimationFrame(tick)})
   })
   await gesture(Math.round(box.width*.28),0)
   const ms=await page.evaluate(()=>{
     cancelAnimationFrame(window.raf)
     const a=window.framesDuringDrag
     return (a.at(-1)-a[0])/(a.length-1)
   })
   results.push(ms.toFixed(1))
 }
 console.log(width,'mean rAF intervals (ms)',results,'transfer bytes',await page.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)))
 await page.close()
}
}finally{await browser.close()}
