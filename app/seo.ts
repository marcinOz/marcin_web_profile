import type {Metadata} from 'next'
import {links} from '../content'
export type Language = 'pl'|'en'
export const baseUrl = 'https://marcinoziemski.pl'
export function metadataFor(lang:Language) {
  const title='Marcin Oziemski — Engineering, Product & AI'
  const description=lang==='pl'
    ? 'Marcin Oziemski: prowadzenie zespołów inżynieryjnych, rozwój produktów i AI w praktyce. Poznaj doświadczenie i projekty.'
    : 'Marcin Oziemski: engineering leadership, product development and AI in practice. Explore experience and projects.'
  return {metadataBase:new URL(baseUrl),title,description,
    alternates:{canonical:`/${lang}`,languages:{pl:'/pl',en:'/en'}},
    openGraph:{title,description,url:`/${lang}`,type:'website',locale:lang==='pl'?'pl_PL':'en_US'}} satisfies Metadata
}

export function structuredData(lang:Language) {
  const url=`${baseUrl}/${lang}`
  return {
    '@context':'https://schema.org',
    '@type':'ProfilePage',
    url, inLanguage:lang,
    mainEntity:{
      '@type':'Person', '@id':`${baseUrl}/#marcin-oziemski`,
      name:'Marcin Oziemski', url,
      sameAs:[links.linkedin,links.github],
      worksFor:{'@type':'Organization',name:'OLX'},
      homeLocation:{'@type':'City',name:'Gdańsk'},
      knowsAbout:lang==='pl'
        ? ['Prowadzenie zespołów inżynieryjnych','Rozwój produktów','AI w produktach','AI w cyklu tworzenia oprogramowania','Flutter','Android']
        : ['Engineering leadership','Product development','AI in products','AI-assisted software development','Flutter','Android']
    }
  }
}
