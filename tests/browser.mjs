import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const browser = await chromium.launch({channel:'chrome'})
try {
  const base=process.env.URL || 'http://127.0.0.1:3030/'
  const reader=await browser.newPage({javaScriptEnabled:false})
  for(const lang of ['pl','en']){
    await reader.goto(new URL('/'+lang,base).href)
    assert.equal(await reader.locator('.story:visible h2').count(),7)
    assert.equal(await reader.locator('.summary:visible h3').count(),6)
    const data=JSON.parse(await reader.locator('script[type="application/ld+json"]').textContent())
    assert.equal(data.inLanguage,lang)
    assert.equal(data.url,await reader.locator('link[rel=canonical]').getAttribute('href'))
    assert.equal(data.mainEntity.name,'Marcin Oziemski')
  }
  await reader.close()
  await Promise.all([[1440,900,'3d'],[390,844,'3d'],[360,740,'reduce'],[768,1024,'fallback']].map(async ([width,height,mode])=>{
    const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<800,reducedMotion:mode==='reduce'?'reduce':'no-preference'})
    page.setDefaultTimeout(5000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    if(mode==='fallback') await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
    await page.goto(base)
    await page.waitForLoadState('networkidle')
    await page.getByRole('button',{name:'Switch to English'}).click()

    const modal=page.locator('dialog')
    const canvas=page.locator('canvas')
    const detail=page.locator('.detailSpot[aria-current]')
    const atFraction=async fraction=>{
      await page.waitForFunction(f=>{
        const max=document.documentElement.scrollHeight-innerHeight
        return Math.abs(scrollY/max*6.36-f)<.025
      },fraction)
      await page.waitForTimeout(500)
    }
    const selectDetail=async label=>{
      await detail.waitFor()
      assert.equal(await detail.getAttribute('aria-label'),label)
      if(width<800) await detail.tap()
      else await detail.click()
      await modal.waitFor()
      await page.keyboard.press('Escape')
      await modal.waitFor({state:'hidden'})
    }

    const marks=page.locator('.portraitSpot')
    assert.deepEqual(await marks.evaluateAll(nodes=>nodes.map(n=>n.dataset.index)),['0','1','5','6'])
    for(const [index,time] of [[1,1],[5,5.51],[6,6.36],[0,.6]]) {
      const mark=page.locator(`.portraitSpot[data-index="${index}"]`)
      if(width<800) await mark.tap()
      else await mark.click()
      await atFraction(time)
      if(index!==0) {
        await page.locator('.logo').click()
        await atFraction(0)
      }
    }
    await atFraction(.6)
    if(mode==='3d') {
      await canvas.waitFor()
      const {x,y,width:w,height:h}=await canvas.boundingBox()
      const before=await page.screenshot()
      await page.mouse.move(x+w/2,y+h*.32)
      await page.mouse.down()
      await page.mouse.move(x+w*.72,y+h*.32,{steps:10})
      await page.mouse.up()
      await page.waitForTimeout(200)
      assert.ok(!before.equals(await page.screenshot()))
      const originalCanvas=await canvas.elementHandle()
      await page.getByRole('button',{name:'Zmień na polski'}).click()
      await page.waitForSelector('html[lang=pl] link[rel=canonical][href$="/pl"]',{state:'attached'})
      await atFraction(.6)
      await page.goBack()
      await page.waitForSelector('html[lang=en] link[rel=canonical][href$="/en"]',{state:'attached'})
      await atFraction(.6)
      assert.ok(await originalCanvas.evaluate(node=>node===document.querySelector('canvas')))
      await page.locator('.stage > [role=button]').press('Home')
      await page.waitForTimeout(550)
      await selectDetail('Android')
    } else {
      assert.equal(await canvas.count(),0)
      await page.locator('.read').click()
      await modal.waitFor()
      await page.keyboard.press('Escape')
      await modal.waitFor({state:'hidden'})
    }

    await page.locator('footer button').click()
    await atFraction(1)
    if(mode==='3d') {
      await detail.click()
      await atFraction(1.42)
      await page.locator('.portal .read').click()
      await modal.getByText(/Netguru/).filter({visible:true}).first().waitFor()
      await page.keyboard.press('Escape')
      await page.evaluate(()=>{
        window.scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*.6/6.36,behavior:'instant'})
      })
      await atFraction(.6)
      assert.equal(await detail.getAttribute('aria-label'),'Android')
      await page.locator('footer button').click()
      await atFraction(1)
    } else {
      await page.locator('.read').click()
      await modal.getByText(/Netguru/).filter({visible:true}).first().waitFor()
      await page.keyboard.press('Escape')
    }
    await page.locator('footer button').click()
    await atFraction(1.42)
    for (const [i,f] of [[0,1.42],[1,1.57],[2,1.76]]) {
      await atFraction(f)
      assert.equal(await page.locator('.steps button').nth(i).getAttribute('aria-current'),'step')
      const read=await page.locator('.portal .read').boundingBox()
      const footer=await page.locator('footer').boundingBox()
      assert.ok(read.y+read.height<footer.y,JSON.stringify({width,read,footer}))
      await page.locator('footer button').click()
    }
    await atFraction(2.6)
    await page.getByRole('heading',{name:'Product',exact:true}).waitFor()
    if(mode==='3d') await selectDetail('Product')
    await page.locator('.read').click()
    await modal.waitFor()
    await page.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})
    // Scroll forward from Product to the AI tattoo.
    await page.evaluate(()=>{
      window.scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*3.06/6.36,behavior:'instant'})
    })
    await atFraction(3.06)
    await page.getByRole('heading',{name:'AI in practice',exact:true}).waitFor()
    if(mode==='3d') {
      assert.equal(await detail.getAttribute('aria-label'),'AI')
      await detail.click()
    } else await page.locator('footer button').click()
    await atFraction(3.4)
    for (const [i,f] of [[0,3.4],[1,3.57],[2,3.8]]) {
      await atFraction(f)
      assert.equal(await page.locator('.portal.olx .steps button').nth(i).getAttribute('aria-current'),'step')
      const read=await page.locator('.portal.olx .read').boundingBox()
      const footer=await page.locator('footer').boundingBox()
      assert.ok(read.y+read.height<footer.y,JSON.stringify({width,read,footer}))
      if(i<2) await page.locator('footer button').click()
    }
    await page.locator('.portal.olx .read').click()
    await modal.waitFor()
    await page.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})
    // Scroll beyond the OLX portal to the Knowledge Sharing tattoo.
    await page.evaluate(()=>{
      window.scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*4.37/6.36,behavior:'instant'})
    })
    await atFraction(4.37)
    await page.getByRole('heading',{name:'Sharing knowledge',exact:true}).waitFor()
    if(mode==='3d') await page.getByRole('button',{name:'Sharing knowledge',exact:true}).click()
    else await page.locator('.read').click()
    await modal.waitFor()
    await page.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})

    // The last frame stays on the forearm and is interactive.
    await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight))
    await atFraction(6.36)
    await page.getByRole('heading',{name:'Beyond work',exact:true}).waitFor()
    assert.equal(await page.locator('.coast').count(),0)
    await page.locator('footer').getByText(/Back to portrait/).waitFor()
    if(mode==='3d') await selectDetail('Beyond Work')

    // Reverse into the OLX portal and verify its last step is restored.
    await page.evaluate(()=>{
      window.scrollTo({top:(document.documentElement.scrollHeight-innerHeight)*3.8/6.36,behavior:'instant'})
    })
    await atFraction(3.8)
    assert.equal(await page.locator('.portal.olx .steps button').nth(2).getAttribute('aria-current'),'step')
    await page.getByRole('button',{name:'Marcin Oziemski'}).click()
    await atFraction(0)

    await page.locator('nav button').first().click()
    await page.getByRole('heading',{name:'Chapters'}).waitFor()
    await page.locator('.row').nth(1).click()
    await modal.waitFor({state:'hidden'})
    await atFraction(1)
    await page.locator('.read').click()
    await modal.getByText(/Netguru/).filter({visible:true}).first().waitFor()
    await page.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})

    // Reach the product chapter from the chapter menu as well.
    await page.locator('nav button').first().click()
    await page.getByRole('heading',{name:'Chapters'}).waitFor()
    await page.locator('.row').nth(2).click()
    await modal.waitFor({state:'hidden'})
    await atFraction(2.6)
    await page.getByRole('heading',{name:'Product',exact:true}).waitFor()
    if(mode==='3d') await selectDetail('Product')
    await page.locator('.read').click()
    await modal.waitFor()
    await page.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})
    // Reach AI from the chapter menu and open the story.
    await page.locator('nav button').first().click()
    await page.getByRole('heading',{name:'Chapters'}).waitFor()
    await page.locator('.row').nth(3).click()
    await modal.waitFor({state:'hidden'})
    await atFraction(3.06)
    await page.getByRole('heading',{name:'AI in practice',exact:true}).waitFor()
    await page.locator('.read').click()
    await modal.waitFor()
    await page.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})
    // The Knowledge Sharing menu entry jumps to its chapter destination.
    await page.locator('nav button').first().click()
    await page.getByRole('heading',{name:'Chapters'}).waitFor()
    await page.locator('.row').nth(4).click()
    await modal.waitFor({state:'hidden'})
    await atFraction(4.8)
    await page.getByRole('heading',{name:'Sharing knowledge',exact:true}).waitFor()
    await page.locator('footer button').click()
    await atFraction(5.51)
    await page.getByRole('heading',{name:'Impact',exact:true}).waitFor()
    for (const result of ['<2 days', '>85%', '7 → 3', '13 → 25']) await page.locator('.impactResults').getByText(result,{exact:true}).waitFor()
    if(mode==='3d') await detail.click()
    else await page.locator('.read').click()
    await modal.waitFor()
    await page.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})
    await page.locator('nav button').first().click()
    await page.getByRole('heading',{name:'Chapters'}).waitFor()
    await page.locator('.row').nth(5).click()
    await modal.waitFor({state:'hidden'})
    await atFraction(5.51)
    await page.locator('nav button').first().click()
    await page.locator('.row').nth(6).click()
    await atFraction(6.36)
    await page.getByRole('heading',{name:'Beyond work',exact:true}).waitFor()
    assert.deepEqual(errors,[])
    console.log(width,mode,'passed')
    await page.close()
  }))
} finally {
  await browser.close()
}
