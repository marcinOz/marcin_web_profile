import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright'
const browser=await chromium.launch({channel:'chrome'})
const size={width:1280,height:800}
try {
  const page=await browser.newPage({viewport:size})
  await page.goto(process.env.URL || 'http://127.0.0.1:3030')
  await page.waitForSelector('.stage canvas')
  await page.waitForLoadState('networkidle')
  const video=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','30','-i','pipe:0','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart','/tmp/impact-beyond.mp4'],{stdio:['pipe','inherit','inherit']})
  const done=once(video,'close')
  const session=await page.context().newCDPSession(page)
  let frame=0
  let start
  session.on('Page.screencastFrame',({data,metadata,sessionId})=>{
    session.send('Page.screencastFrameAck',{sessionId})
    start??=metadata.timestamp
    while(frame<=Math.round(30*(metadata.timestamp-start))){
      video.stdin.write(Buffer.from(data,'base64'))
      frame++
    }
  })
  await page.evaluate(()=>window.scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*4.8/6.36))
  await page.waitForTimeout(500)
  await session.send('Page.startScreencast',{format:'jpeg',quality:94})
  await page.waitForTimeout(600)
  await page.evaluate(async () => {
    const end=document.documentElement.scrollHeight-innerHeight
    const start=performance.now()
    await new Promise(resolve=>{
      function step(now){
        const t=Math.min(1,(now-start)/15000)
        window.scrollTo(0,end*(4.8+1.56*t)/6.36)
        if(t===1)resolve()
        else requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    })
  })
  await page.waitForTimeout(1100)
  await session.send('Page.stopScreencast')
  const last=await page.screenshot({type:'jpeg',quality:94})
  for(let i=0;i<30;i++)video.stdin.write(last)
  video.stdin.end()
  if((await done)[0]!==0) throw Error('ffmpeg failed')
} finally { await browser.close() }
