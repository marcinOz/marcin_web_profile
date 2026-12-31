import {notFound} from 'next/navigation'
import Experience from '../Experience'
import {metadataFor} from '../seo'

type Props={params:Promise<{lang:string}>}
export async function generateMetadata({params}:Props) {
  const {lang}=await params
  if(lang!=='pl' && lang!=='en') notFound()
  return metadataFor(lang)
}
export default async function Home({params}:Props) {
  const {lang}=await params
  if(lang!=='pl' && lang!=='en') notFound()
  return <Experience initialLang={lang}/>
}
