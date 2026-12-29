export const timelineEnd = 6.36

export function phase(progress: number, start: number, end: number) {
  const t = Math.max(0, Math.min(1, (progress - start) / (end - start)))
  return .5 - .5 * Math.cos(Math.PI * t)
}

// Frame the tattoo and rotate the forearm on the same curve.
export function cameraPhases(progress: number, motion = true) {
  const move = (start: number, end: number, cut: number) =>
    motion ? phase(progress, start, end) : Number(progress >= cut)
  return {
    turn: move(.62, .91, .765),
    pan: move(2.1, 2.44, 2.27),
    rise: move(2.63, 2.91, 2.77),
    descent: move(4.14, 4.53, 4.36),
    target: move(4.87, 5.32, 5.08),
    coast: move(5.57, 6.02, 5.78),
  }
}

const angles = [0, 32, 106, 180, 254, 328, 360].map(degrees => degrees * Math.PI / 180)
export const inkWidth = 2048
export function tattoo(index: number) {
  const y = [360,666,780,890,1000,1114,1404][index]
  const angle = angles[index]
  const x = ((.5 - angle / (2 * Math.PI) + 1) % 1) * inkWidth
  const centre = [640,632,629,625,622,617,607][index]
  const radius = [61,58,56,53,50,46,38][index]
  const sx = [.82,1.35,1.39,1.39,1.55,1.85,1.72][index]
  const sy = [1,1.45,1.43,1.39,1.48,1.58,1.46][index]
  return {x, y, angle, centre, radius, sx, sy, size:.70, shear:.14+index*.034, focus: 1048 + y / 6}
}

export function framing(progress: number, motion = true) {
  const moves = Object.values(cameraPhases(progress, motion))
  const position = moves.reduce((a,b)=>a+b,0)
  const pullback = Math.sin(Math.PI * (position % 1))**2
  const column = Math.floor(position)
  const start = tattoo(column)
  const end = tattoo(Math.min(6,column+1))
  const centre = start.centre + (end.centre-start.centre)*(position-column)
  const scale = 1.08 + position*.079 - .27*pullback
  const angle = start.angle + (end.angle-start.angle)*(position-column)
  return {position, angle, scale, centre, focus: start.focus+(end.focus-start.focus)*(position-column)}
}

// Front-facing projection shared by the illustration and its chapter buttons.
export const portraitMarks = angles.flatMap((angle,index)=>{
  if(Math.cos(angle)<.18) return []
  const {centre,radius,focus}=tattoo(index)
  return [{index,x:centre-radius*Math.sin(angle),y:focus}]
})
