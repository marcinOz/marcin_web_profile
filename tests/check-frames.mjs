import {chromium} from 'playwright'
import {timelineEnd} from '../scene/timeline.ts'
const browser=await chromium.launch({channel:'chrome'})
try {
 await Promise.all([[1440,900],[390,844],[1349,1285],[360,740]].map(async ([width,height])=>{
 const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500,deviceScaleFactor:.5})
 page.on('pageerror',console.error)
 await page.goto(process.env.URL||'http://127.0.0.1:3030')
 await page.waitForLoadState("networkidle")
 await page.waitForSelector('.stage canvas',{timeout:15000})
 for(const i of [0,.32,.6,.765,1,1.42,1.76,2.27,2.6,2.77,3.06,3.4,3.8,4.335,4.8,5.095,5.51,5.795,6.02,6.19,timelineEnd]){
 await page.evaluate(f=>window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*f),i/timelineEnd)
 await page.waitForTimeout(600)
 const overlap=await page.evaluate(()=>{
 const inside=document.querySelector('.studio').dataset.inside==='true'
 const section=document.querySelector(inside?'.portal section':'.studio>section')
 return Math.round(section.getBoundingClientRect().bottom-document.querySelector('footer').getBoundingClientRect().top)
 })
 if(overlap>0)console.log(width,i,'footer overlap',overlap)
 await page.screenshot({path:'/tmp/m'+width+'-'+i+'.jpg',quality:90})
 }
 for(const [i,t] of [.75,2.25,2.755,4.32,5.07,5.76].entries()){
   await page.evaluate(f=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*f),t/timelineEnd)
   await page.waitForTimeout(500)
   const next=page.locator(`.detailSpot[data-index="${i+1}"]`)
   if(width<500) await next.tap({timeout:4000})
   else await next.click({timeout:4000})
   const stop=[1,2.6,3.06,4.8,5.51,timelineEnd][i]
   await page.waitForFunction(f=>Math.abs(scrollY/(document.documentElement.scrollHeight-innerHeight)-f)<.001,stop/timelineEnd,{timeout:4000})
 }
 console.log(width,'six chapter transitions passed')
 await page.close()
 }))
}finally{await browser.close()}
