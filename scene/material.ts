import { tattoo, inkWidth } from './timeline'
import { CanvasTexture, ShaderMaterial, NoColorSpace } from 'three'
import { drawAndroid, drawTeam, drawCompass, drawAI, drawRipple, drawImpact, drawBeyond } from './Ink'

// Cylindrical UVs. One turn is 2048 pixels, top and bottom meet cuff and watch.
export function livingInk() {
  const canvas = document.createElement('canvas')
  canvas.width = inkWidth
  canvas.height = 1692
  const c = canvas.getContext('2d')!
  const texture = new CanvasTexture(canvas)
  texture.flipY = false
  texture.colorSpace = NoColorSpace
  texture.anisotropy = 4
  const material = new ShaderMaterial({
    uniforms: { ink: { value: texture }, turn: { value: 0 } },
    vertexShader: `
      uniform float turn;
      attribute float _centre;
      varying vec2 mark;
      varying vec3 surface;
      varying vec2 pixel;
      void main(){
        float a = (uv.x-.5)*6.2831853;
        float radius = length(vec2(position.z,position.x-_centre));
        vec3 p = position;
        // Rotate each cross section about its own centreline.
        p.x += position.z*sin(turn) + sin(a)*radius*(cos(turn)-1.);
        p.z = position.z*cos(turn) - sin(a)*radius*sin(turn);
        surface=vec3(sin(a+turn),0.,cos(a+turn));
        mark=uv;
        pixel=vec2(p.x,-p.y);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      uniform sampler2D ink;
      varying vec2 mark;
      varying vec3 surface;
      varying vec2 pixel;
      void main(){
        float x=normalize(surface).x;
        float edge=abs(x);
        float boundary=.38+.07*sin((pixel.y-1100.)*.036);
        float shadow=smoothstep(boundary-.014,boundary+.022,x);
        float cuff=1056.+.22*(pixel.x-617.)+.0018*pow(abs(pixel.x-617.),2.);
        shadow=max(shadow,1.-smoothstep(cuff+18.,cuff+20.,pixel.y));
        vec3 skin=mix(vec3(.937,.713,.556),vec3(.795,.535,.401),shadow);
        skin+=.018*(1.-edge*edge);
        vec2 light=(pixel-vec2(631.,1100.))/vec2(35.,15.);
        skin+=vec3(.046,.068,.084)*(1.-smoothstep(.2,1.,length(light)))*(1.-shadow);
        skin+=.026*(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5);
        skin-=.042*smoothstep(.82,.99,edge);
        vec4 pigment=texture2D(ink,mark);
        float black=max(pigment.a,smoothstep(.927,.946,edge));
        gl_FragColor=vec4(mix(skin,max(vec3(.068,.059,.055),pigment.rgb),black),1.);
      }`
  })
  let previous: number[] = []
  return {
    material,
    update(angle:number, wave:number, team:number, portal:number, compass:number, ai:number, gate:number, ripple:number, hit:number, beyond:number) {
      material.uniforms.turn.value=angle
      const frame=[wave,team,portal,compass,ai,gate,ripple,hit,beyond]
      if(frame.every((v,i)=>previous[i]===v)) return
      previous=frame
      c.clearRect(0,0,canvas.width,canvas.height)
      function stamp(index:number, draw:()=>void){
        const {x,y,size,sx,sy,shear}=tattoo(index)
        // Every mark remains on the skin throughout the journey.
        for(const u of x<300?[x,x+inkWidth]:x>inkWidth-300?[x,x-inkWidth]:[x]){
          c.save()
          c.translate(u,y)
          c.scale(size,size)
          c.transform(sx,0,shear,sy,0,0)
          draw()
          c.restore()
        }
      }
      stamp(0,()=>{c.translate(-256,-254);drawAndroid(c,wave)})
      stamp(1,()=>drawTeam(c,team,portal))
      stamp(2,()=>drawCompass(c,compass))
      stamp(3,()=>drawAI(c,ai,gate))
      stamp(4,()=>drawRipple(c,ripple))
      stamp(5,()=>drawImpact(c,hit))
      stamp(6,()=>drawBeyond(c,beyond))
      texture.needsUpdate=true
    },
    dispose(){ material.dispose();texture.dispose() }
  }
}
