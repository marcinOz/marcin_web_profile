import {inkWidth, portraitMarks, tattoo} from '../scene/timeline'

export function Portrait() {
  return <svg viewBox="500 0 820 1640" aria-hidden="true">
    <defs>
      <clipPath id="silhouette">
        <path d="M804 312L792 215Q790 173 829 141L819 141Q846 116 880 111L875 106Q956 84 1006 150Q1049 155 1027 300Q1052 288 1035 352Q1025 394 1015 391L997 453L999 478Q1013 476 1045 534L1187 596Q1251 608 1267 828L1264 949L1256 989L1274 1095L1263 1110L1236 1320L1224 1420Q1236 1464 1210 1552L1171 1587L1120 1608Q1080 1618 1105 1587L1128 1557L1132 1526Q1111 1570 1089 1566L1082 1650L1069 1870H645L631 1800L656 1558L649 1475L694 1374L712 1278L697 1110L636 1320L625 1360L645 1442L630 1560Q594 1574 556 1530L544 1460L566 1364Q538 1358 558 1308L571 1302L590 1063L580 1043L605 965L603 926L625 733Q638 640 686 615L805 559Q822 510 840 503L840 474Q806 427 807 395Q774 319 795 312Z"/>
      </clipPath>
      <linearGradient id="armShade" x1="0" x2="1" y1="0" y2="0">
        <stop stopColor="#d59872"/>
        <stop offset=".76" stopColor="#cc8967"/>
        <stop offset="1" stopColor="#bf795a"/>
      </linearGradient>
      <linearGradient id="armLight" x1="0" x2=".8" y1="0" y2="1">
        <stop stopColor="#efb68e"/>
        <stop offset=".42" stopColor="#f1b58c"/>
        <stop offset="1" stopColor="#e9ac85"/>
      </linearGradient>
      <clipPath id="armSkin">
        <path d="M166 178 Q191 169 239 186 L469 263 Q455 379 419 514 Q354 724 265 959 Q209 941 114 941 L130 442 Q135 269 166 178Z"/>
      </clipPath>
      <pattern id="armGrain" width="17" height="19" patternUnits="userSpaceOnUse">
        <circle cx="3" cy="5" r=".8" fill="#70462e" opacity=".14"/>
        <circle cx="12" cy="14" r=".7" fill="#fff1d2" opacity=".24"/>
        <circle cx="8" cy="2" r=".6" fill="#70462e" opacity=".12"/>
      </pattern>
    </defs>
    <image href="/portrait.webp" width="1752" height="2336" clipPath="url(#silhouette)"/>
    {/* Match the source illustration's forearm lighting before the 3D scene loads. */}
    <g transform="translate(540 1000) scale(.3333333333)" clipPath="url(#armSkin)">
      <path fill="url(#armShade)" d="M100 160H490V980H100Z"/>
      <path fill="url(#armLight)" d="M129 221 Q181 196 248 220 Q316 241 357 279 Q372 314 354 443 Q330 655 230 951 Q163 938 107 943Z"/>
      <path fill="url(#armGrain)" d="M100 160H490V980H100Z"/>
      <g fill="none" stroke="#a56f50" strokeWidth="2" strokeLinecap="round" opacity=".28">
        <path d="M133 461l20-27 M139 510l35-39 M133 548l43-48 M128 618l25-28 M126 688l43-44 M124 742l35-31 M124 795l39-38 M138 836l34-36"/>
      </g>
    </g>
    {portraitMarks.map(({index,x,y})=>{
      const mark=tattoo(index)
      const {sx,sy,shear,size}=mark
      const projection=mark.radius*2*Math.PI/inkWidth*Math.cos(mark.angle)
      return <g key={index} transform={`translate(${x} ${y}) scale(${projection*size} ${size/6}) matrix(${sx} 0 ${shear} ${sy} 0 0)`}
        fill="none" stroke="#352a23" strokeLinecap="round" strokeLinejoin="round">
        <PortraitMark index={index}/>
      </g>
    })}
  </svg>
}

function PortraitMark({index}:{index:number}) {
  if(index===0) return <g transform="translate(-256 -254)" strokeWidth="17">
    <path d="M170 220 A86 86 0 0 1 342 220Z M207 147l-23-37 M305 147l23-37 M170 220V330 Q170 346 187 346H204V382 A17 17 0 0 0 238 382V346H274V382 A17 17 0 0 0 308 382V346H325 Q342 346 342 330V220 M170 238 A19 19 0 0 0 132 238V297 A19 19 0 0 0 170 297 M342 238 A19 19 0 0 1 380 238V297 A19 19 0 0 1 342 297"/>
    <g fill="#352a23" stroke="none"><circle cx="221" cy="184" r="11.5"/><circle cx="291" cy="184" r="11.5"/></g>
  </g>
  if(index===1) return <g strokeWidth="14">
    <circle cx="0" cy="-70" r="19"/><circle cx="-78" cy="28" r="19"/><circle cx="78" cy="28" r="19"/>
    <path d="M-34-9 Q-34-40 0-40 Q34-40 34-9 M-112 89 Q-112 58-78 58 Q-44 58-44 89 M44 89 Q44 58 78 58 Q112 58 112 89 M-45-87 Q-76-68-87-34 M45-87 Q76-68 87-34 M-20 99 Q0 102 20 99"/>
  </g>
  if(index===5) return <g>
    {[23,50,77].map(r=><path key={r} strokeWidth="7" d={`M${r*Math.cos(-.64)} ${r*Math.sin(-.64)} A${r} ${r} 0 1 1 ${r*Math.cos(-1.02)} ${r*Math.sin(-1.02)}`}/>)}
    <circle r="8" fill="#352a23" stroke="none"/>
    <g transform="rotate(-47.55) translate(32 0)" strokeWidth="7"><path d="M0 0H118 M17-9L0 0L17 9 M81 0L99-17H120L104 0L120 17H99Z"/></g>
  </g>
  if(index===6) return <g>
    <path strokeWidth="9" d="M-118 51 Q-83 47-58 12 Q-46-5-31-24 Q-10-50 19-49 Q48-48 60-26 Q66-15 65-3 Q48-23 29-17 Q4-9 11 20 Q16 43 41 52 Q63 60 85 49 Q101 41 118 45"/>
    <path strokeWidth="7" d="M-104 76 C-55 84-25 44 18 70 Q57 94 105 69"/>
    <path strokeWidth="5" d="M-71 96 Q-32 72 4 91 Q32 106 68 91 M-79 54 Q-57 43-37 12 T6-31 M-55 59 Q-32 44-17 14"/>
    {[[-95,-44,10],[-61,-88,18],[32,-102,11],[88,-67,16]].map(([x,y,r],i)=><path key={i} transform={`translate(${x} ${y}) scale(${r*.83} ${r})`} stroke="none" fill="#352a23" d="M0-1 Q.12-.12 1 0 Q.12.12 0 1 Q-.12.12-1 0 Q-.12-.12 0-1Z"/>)}
  </g>
  return null
}
