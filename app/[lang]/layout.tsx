import '@fontsource-variable/manrope'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/barlow-condensed/latin-ext-800.css'
import '../style.css'
import {notFound} from 'next/navigation'

export function generateStaticParams() { return [{lang:'pl'},{lang:'en'}] }
export default async function Layout({children,params}:{children:React.ReactNode;params:Promise<{lang:string}>}) {
  const {lang}=await params
  if(lang!=='pl' && lang!=='en') notFound()
  return <html lang={lang}><head><link rel="preload" as="image" href="/netguru.webp"/><link rel="preload" as="image" href="/olx.webp"/></head><body>{children}</body></html>
}
