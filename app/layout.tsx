import '@fontsource-variable/manrope'
import '@fontsource/barlow-condensed/latin-800.css'
import '@fontsource/barlow-condensed/latin-ext-800.css'
import './style.css'
export const metadata = { title: 'Marcin Oziemski — Engineering, Product & AI', description: 'Gdańsk · Engineering & Product Manager at OLX. Poznaj moje projekty i zespoły.' }
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="pl"><head><link rel="preload" as="image" href="/netguru.webp"/><link rel="preload" as="image" href="/olx.webp"/></head><body>{children}</body></html>
}
