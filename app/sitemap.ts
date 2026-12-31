import type {MetadataRoute} from 'next'
import {baseUrl} from './seo'
export default function sitemap():MetadataRoute.Sitemap {
  return ['pl','en'].map(lang=>({
    url:`${baseUrl}/${lang}`,
    alternates:{languages:{pl:`${baseUrl}/pl`,en:`${baseUrl}/en`}}
  }))
}
