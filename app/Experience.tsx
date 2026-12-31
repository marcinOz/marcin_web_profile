'use client'
import {Component, memo, useEffect, useRef, useState, type CSSProperties, type ReactNode} from 'react'
import dynamic from 'next/dynamic'
import {usePathname} from 'next/navigation'
import {baseUrl,metadataFor,structuredData,type Language} from './seo'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {content,links} from '../content'
import {impact, works} from './impact'
import {netguru} from './netguru'
import {olx} from './olx'
import {timelineEnd, framing, portraitMarks} from '../scene/timeline'
import {Portal} from './Portal'
import {Portrait} from './Portrait'

const Stage=dynamic(()=>import('../scene/Stage'),{ssr:false})
class SafeScene extends Component<{children:ReactNode; fail:()=>void}> {
  state={failed:false}
  static getDerivedStateFromError(){return {failed:true}}
  componentDidCatch(){this.props.fail()}
  render(){return this.state.failed?null:this.props.children}
}

const destinations=[.6,1,2.6,3.06,4.8,5.51,timelineEnd]
const clamp=gsap.utils.clamp(0,1)
// Change language in place so the WebGL canvas keeps its rotation and scroll position.
export default function Experience({initialLang}:{initialLang:Language}){
  const path=usePathname()
  const lang=path==='/en'?'en':path==='/pl'?'pl':initialLang
  useEffect(()=>{
    document.documentElement.lang=lang
    const {description,openGraph}=metadataFor(lang)
    const url=baseUrl+openGraph.url
    document.querySelector('link[rel=canonical]')?.setAttribute('href',url)
    document.querySelector('meta[name=description]')?.setAttribute('content',description)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content',description)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content',url)
    document.querySelector('meta[property="og:locale"]')?.setAttribute('content',openGraph.locale)
  },[lang])
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html:JSON.stringify(structuredData(lang)).replace(/</g,'\\u003c')
    }}/>
    <PortraitExperience lang={lang}/>
  </>
}

function PortraitExperience({lang}:{lang:Language}){
  const [fraction,setProgress]=useState(0)
  const progress=fraction*timelineEnd
  const [motion,setMotion]=useState(false)
  const [ready,setReady]=useState(false)
  const [panel,setPanel]=useState(-1)
  const dialog=useRef<HTMLDialogElement>(null)
  const pl=lang==='pl', chapters=content[lang]
  const em=progress>=.765
  const pm=progress>=2.27
  const ai=progress>=2.77
  const ripple=progress>=4.36
  const results=progress>=5.08
  const beyond=progress>=5.78
  const index=beyond?6:results?5:ripple?4:ai?3:pm?2:em?1:0
  const chapter=chapters[index]
  const active=progress>.21
  const ease=gsap.parseEase('sine.inOut')
  const frame=framing(progress,motion)
  const reveal=ready?1:0
  const exit=motion?ease(clamp((progress-1.82)/.24)):Number(progress>=1.93)
  const returnToArm=motion?ease(clamp((progress-3.86)/.24)):Number(progress>=3.98)
  const iris=ai?(motion?ease(clamp((progress-3.19)/.2)):Number(progress>=3.32))-returnToArm:motion?ease(clamp((progress-1.14)/.24))-exit:Number(progress>=1.32)-exit
  const inside=iris>.68
  const step=ai?(progress>=3.68?2:progress>=3.49?1:0):progress>=1.68?2:progress>=1.51?1:0
  function nextStop(): [number,string] {
    if(beyond) return [0,pl?'Wróć do portretu':'Back to portrait']
    if(results) return [timelineEnd,pl?'Dalej · Poza pracą':'Next · Beyond work']
    if(ripple) return [5.51,pl?'Dalej · Rezultaty':'Next · Impact']
    if(inside && step<2) return [(ai?[3.57,3.8]:[1.57,1.76])[step],pl?'Dalej':'Next']
    if(ai){
      if(inside||returnToArm>0) return [4.8,pl?'Dalej · Dzielenie się wiedzą':'Next · Knowledge sharing']
      return [3.4,pl?'Otwórz portal · OLX':'Enter portal · OLX']
    }
    if(pm) return [3.06,pl?'Dalej · AI':'Next · AI']
    if(inside||exit>0) return [2.6,pl?'Dalej · Produkt':'Next · Product']
    if(em) return [1.42,pl?'Otwórz portal · Netguru':'Enter portal · Netguru']
    if(active) return [1,pl?'Dalej · Lider zespołów':'Next · Engineering leadership']
    return [.6,pl?'Odkryj tatuaże':'Explore the ink']
  }
  const [destination,nextLabel]=nextStop()
  const zoom=motion?ease(clamp(progress/.55)):Number(active)
  const height=92*Math.pow(motion?10.3:4.6,zoom)*(motion?1+(frame.scale-1)*zoom:1)
  const focusY=motion?frame.focus:1110
  const shift=15.64*(1-zoom)+(motion?(frame.centre-631.2)*height/1640:8)*zoom
  // Ease copy away from the focal point on both sides of each camera move.
  const cuts=[.21,.765,2.27,2.77,4.36,5.08,5.78]
  const cut=cuts.reduce((nearest,n)=>Math.abs(progress-n)<Math.abs(progress-nearest)?n:nearest)
  const distance=progress-cut
  const fade=motion?ease(clamp(Math.abs(distance)/.095)):1
  const copyOpacity=(.4+.6*fade)*(1-ease(clamp(iris/.48)))
  function go(fraction:number){
    window.scrollTo({top:fraction/timelineEnd*(document.documentElement.scrollHeight-innerHeight),behavior:motion?'smooth':'instant'})
  }
  useEffect(()=>{
    gsap.registerPlugin(ScrollTrigger)
    const media=matchMedia('(prefers-reduced-motion: reduce)')
    function configure(){
      setReady(false)
      setMotion(!media.matches && !!document.createElement('canvas').getContext('webgl2'))
    }
    configure()
    media.addEventListener('change',configure)
    const playhead={value:0}
    const glide=gsap.quickTo(playhead,'value',{
      duration:.19,ease:'power2.out',onUpdate:()=>setProgress(playhead.value)
    })
    const scroll=ScrollTrigger.create({start:0,end:'max',onUpdate:self=>{
      if(media.matches) {
        glide.tween.pause()
        playhead.value=self.progress
        setProgress(self.progress)
      } else glide(self.progress)
    }})
    playhead.value=scroll.progress
    setProgress(scroll.progress)
    return ()=>{media.removeEventListener('change',configure);scroll.kill();glide.tween.kill()}
  },[])
  useEffect(()=>{
    if(panel===-1)return
    const node=dialog.current!
    node.showModal()
    node.scrollTop=0
    document.documentElement.style.overflow='hidden'
    return ()=>{document.documentElement.style.overflow=''}
  },[panel])
  const open=(i:number)=>setPanel(i)
  const close=()=>dialog.current?.close()
  return <main style={{height:(100+370*timelineEnd)+"svh"}}>
    <div className="studio" data-closeup={zoom>.29} data-inside={inside}>
      <header>
        <button className="logo" onClick={()=>go(0)} aria-label="Marcin Oziemski">
          <svg width="62" height="34" viewBox="0 0 62 34" fill="currentColor"><path d="M0 32L6 2H13L17 16L26 2H34L28 32H20L23 17L15 28L11 17L8 32Z"/><ellipse cx="46" cy="17" rx="10" ry="12" transform="rotate(18 46 17)" fill="none" stroke="currentColor" strokeWidth="8"/></svg>
        </button>
        <nav>
          <button onClick={()=>open(-2)}><span className="menuIcon"/> {pl?'Rozdziały':'Chapters'}</button>
          <a href={pl?'/en':'/pl'} role="button" aria-label={pl?'Switch to English':'Zmień na polski'} onClick={event=>{
            if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return
            event.preventDefault()
            window.history.pushState(null,'',event.currentTarget.href)
          }}><span className={pl?'':'dim'}>PL</span><span className="slash">/</span><span className={pl?'dim':''}>EN</span></a>
          <a className="contact" href={links.linkedin}>{pl?'Kontakt':'Contact'} <span>↗</span></a>
        </nav>
      </header>
      <div className="art" inert={inside} style={{'--zoom':zoom} as CSSProperties}>
        <div className="sun" style={{opacity:1-ease(clamp((zoom-.28)/.5)),transform:'scale('+(1-.32*zoom)+')'}}/>
        <div className="portrait" style={{
          height:height+'%', top:(70.28-23*zoom-focusY/1640*height)+'%',
          left:`calc(50% - ${shift}cqh)`,
          transform:'translateX(-16%)'
        }}>
          <Portrait/>
          {(!active||!ready)&&portraitMarks.map(({index:i,x,y})=>
            <button key={i} className="spot portraitSpot" data-index={i}
              style={{left:(x-500)/820*100+'%',top:y/1640*100+'%'}}
              aria-label={i===0?'Android':chapters[i].title}
              onClick={()=>active&&i===index?open(i):go(destinations[i])}/>
          )}
          {motion&&<div className="stage" inert={!active||reveal<.5} style={{opacity:reveal}}>
            <SafeScene fail={()=>{setMotion(false);setReady(false)}}><Stage onNavigate={i=>go(destinations[i])} progress={progress} lang={lang} onReady={()=>setReady(true)} onSelect={()=>{if(progress<.48)go(.6);else if(ai&&!ripple)go(3.4);else if(em&&!pm)go(1.42);else open(index)}}/></SafeScene>
          </div>}
          <svg className="trim" viewBox="500 0 820 1640" aria-hidden="true" style={{opacity:reveal}}>
            <path fill="#29282d" stroke="#151418" strokeWidth="5" d="M582 1046 Q596 988 607 989 Q657 992 717 1012 L706 1086 C660 1072 599 1041 586 1060Z"/>
            <path fill="#17161a" d="M586 1053 Q605 1032 686 1063 Q630 1037 606 1038 Q637 1036 673 1045 Q624 1024 598 1027 Q609 1003 690 1027 Q656 1011 604 1006Z M698 1010 L718 1009 L708 1088 L692 1081 Q710 1037 698 1010"/>
            <path fill="#292a2d" stroke="#151418" strokeWidth="4" d="M565 1316 Q608 1315 637 1326 L634 1356 Q600 1347 565 1349Z"/>
            <path fill="#49494a" stroke="#18181a" strokeWidth="4" d="M579 1309 Q562 1296 557 1315 L553 1347 Q555 1363 570 1362Z"/>
          </svg>
        </div>
      </div>
      <section data-ai={ai&&!ripple} data-impact={ripple&&!beyond} style={{opacity:copyOpacity,translate:`0 ${Math.sign(distance)*(1-fade)*16}px`}} inert={inside||iris>.48} key={active?chapter.id:"hero"}>
        <div className="eyebrow">{active?`0${index+1} / 07   ·   ${['Android','EM','PM','AI','Knowledge Sharing','Impact','Beyond Work'][index]}`:pl?'Gdańsk, Polska':'Gdańsk, Poland'}</div>
        {active?<><h1 className="chapter">{chapter.title}</h1>
          {results&&!beyond?<div className="impactResults">{impact[lang].map((item,i)=>{
            const show=motion?ease(clamp((progress-5.24-i*.064)/.12)):1
            return <div key={item.value} style={{opacity:.6+.4*show,transform:`translateY(${(1-show)*6}px)`}}><strong>{item.value}</strong><p>{item.label}</p></div>
          })}</div>:ripple&&!beyond?<div className="works">{works.map((work,i)=>{
            const show=motion?ease(clamp((progress-4.55-i*.068)/.105)):1
            return <a key={work.url} href={work.url} style={{opacity:.55+.45*show,transform:`translateY(${(1-show)*5}px)`}}>
              <small>{work[lang]}</small>{work.title}<span>↗</span>
            </a>
          })}</div>:<p>{chapter.body}</p>}
          <button className="read" onClick={()=>open(index)}>{pl?'Moja historia':'My story'} ↗</button>
        </>:<><h1>Marcin<br/>Oziemski<span>.</span></h1>
          <p>{pl?'Łączę inżynierię, produkt i AI. W OLX prowadzę zespół Agentic Marketplace.':'I bring engineering, product and AI together. I lead Agentic Marketplace at OLX.'}</p>
        </>}
      </section>
      {iris>0&&<Portal ai={ai} travel={motion?ease(clamp((progress-(ai?3.32:1.34))/.5)):.5} iris={iris} step={step} lang={lang} inside={inside} go={go} read={()=>open(index)}/>}
      <footer>
        <button onClick={()=>go(destination)}><b>{destination?'↓':'↑'}</b>{nextLabel}</button>
        {active&&reveal>.9&&(ripple||progress<1.04||(pm&&progress<3.12))&&<span>↔ {pl?'Przeciągnij, aby obrócić':'Drag to rotate'}</span>}
      </footer>
    </div>
    <dialog ref={dialog} onClose={()=>setPanel(-1)} onClick={e=>{if(e.target===dialog.current) close()}}>
      <article>
        <button className="close" onClick={close} aria-label={pl?'Zamknij':'Close'}>×</button>
        {panel===-2?<><h2>{pl?'Rozdziały':'Chapters'}</h2>
          {chapters.map((c,i)=><button className="row" key={c.id} onClick={()=>{close();requestAnimationFrame(()=>go(destinations[i]))}}><small>0{i+1}</small>{c.title}<span>↗</span></button>)}</>:
          panel>=0&&<button className="back" onClick={()=>open(-2)}>← {pl?'Rozdziały':'Chapters'}</button>
        }
        <Stories lang={lang} panel={panel}/>
        <aside><a href={links.linkedin}>LinkedIn ↗</a><a href={links.github}>GitHub ↗</a></aside>
      </article>
    </dialog>
  </main>
}

// Keep the full chapter text in the initial HTML without rebuilding it on every scroll frame.
const Stories=memo(function Stories({lang,panel}:{lang:'pl'|'en',panel:number}){
  return content[lang].map((item,i)=>{
    const portal=item.id==='em'?netguru[lang]:item.id==='ai'?olx[lang]:null
    return <div key={item.id} className="story" hidden={panel!==i}>
      <h2>{item.title}</h2>
      <div className="summary">
        <p>{item.body}</p>
        {portal?.steps.map(step=><div key={step.title}><h3>{step.title}</h3><p>{step.body}</p></div>)}
        {item.id==='knowledge'&&<ul>{works.map(work=><li key={work.url}><a href={work.url}>{work.title} ↗</a></li>)}</ul>}
        {item.id==='impact'&&<ul>{impact[lang].map(result=><li key={result.value}>{result.value} · {result.label}</li>)}</ul>}
      </div>
      {item.story.split('\n\n').map(s=><p key={s}>{s}</p>)}
    </div>
  })
})
