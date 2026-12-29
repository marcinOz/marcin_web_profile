import {olx} from './olx'
import {netguru} from './netguru'

export function Portal({ai,iris,travel,lang,step,inside,go,read}:{
  ai:boolean,iris:number,travel:number,lang:'pl'|'en',step:number,inside:boolean,go:(p:number)=>void,read:()=>void
}){
  const pl=lang==='pl'
  const story=(ai?olx:netguru)[lang]
  return <div className={ai?'portal olx':'portal'} inert={!inside} style={{clipPath:`circle(${iris*110}vmax at var(--cx) var(--cy))`}}>
    <div className="space" aria-hidden="true">
      <div className="orbit" style={{transform:`translateZ(${(iris-1)*950+travel*140}px) rotateY(${-6+travel*12}deg)`}}>
        <div className="workshop"/>
        {[0,1,2].map(i=><div key={i} className="halo" style={{
          transform:`rotateZ(${-16+i*13}deg) rotateX(${65+i*7}deg) rotateZ(${120*travel+i*93}deg)`
        }}><i/><i/></div>)}
        {Array.from({length:54},(_,i)=>{
          const a=i*2.4, r=42+(i%11)*2
          return <i className="dust" key={i} style={{
            left:50+Math.cos(a)*r+'%',top:50+Math.sin(a)*r+'%',
            transform:`translateZ(${(i%8-4)*64+travel*130}px) scale(${.4+i%4*.25})`
          }}/>
        })}
      </div>
    </div>
    {iris<1&&[0,1,2,3,4].map(i=><div key={i} className="tunnel" aria-hidden="true" style={{
      width:220*iris**(1+i*.36)+'vmax',opacity:1-iris**3,transform:`rotate(${i*35+iris*100}deg)`
    }}/>)}
    <section style={{opacity:Math.max(0,(iris-.68)/.32)}}>
      <div className="eyebrow">{ai?'04 / 07　·　OLX':'02 / 07　·　Netguru'}</div>
      <h1 className="chapter">{ai?<>Agentic <br/>Marketplace</>:<>{pl?'Zespół':'The'} <br/>Flutter{pl?'':' team'}</>}<span>.</span></h1>
      <div className="steps">{story.steps.map((s,i)=><button key={i} aria-current={step===i?'step':undefined} aria-label={s.title} onClick={()=>go((ai?[3.4,3.57,3.8]:[1.42,1.57,1.76])[i])}>0{i+1}</button>)}</div>
      <div key={step} className="beat" aria-live="polite">
        <h3>{story.steps[step].title}</h3>
        <p>{story.steps[step].body}</p>
      </div>
      <button className="read" onClick={read}>{pl?'Cała historia':'Full story'} ↗</button>
    </section>
  </div>
}
