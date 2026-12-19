const lang = document.querySelector('#lang')
const labels = document.querySelectorAll('[data-zh]')
const links = document.querySelectorAll('[data-project]')
const url = new URL(location.href)
function translate(zh) {
  document.documentElement.lang = zh ? 'zh-CN' : 'en'
  lang.textContent = zh ? 'EN' : '中文'
  for (const el of labels) {
    el.dataset.en ??= el.textContent
    el.textContent = zh ? el.dataset.zh : el.dataset.en
  }
  for (const a of links) {
    const target = new URL(a.href)
    target.searchParams.set('lang', zh ? 'zh' : 'en')
    a.href = target
  }
}
translate((url.searchParams.get('lang') || navigator.language).startsWith('zh'))
lang.onclick = () => {
  const zh = document.documentElement.lang === 'en'
  const current = new URL(location.href)
  current.searchParams.set('lang', zh ? 'zh' : 'en')
  history.replaceState(null, '', current)
  translate(zh)
}

// A sampled analytic surface with uniformly quantized heights.
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let levels = 15, width, height, visible = false, frame, last = 0, time = 0
const rows = Array.from({length:67}, (_,j) => {
  const z = j/33 - 1
  return {z, points:Array.from({length:93}, (_,i) => {
    const x = i/46 - 1
    return {x, radius:Math.hypot(x,z), env:Math.exp(-1.6*(x*x+z*z))}
  })}
})
function draw() {
  ctx.clearRect(0,0,width,height)
  const unit = Math.min(width*.335, height*.445)
  ctx.save()
  ctx.translate(width*.5,height*.52)
  ctx.scale(unit,unit)
  for(const {z,points} of rows) {
    const f = (z+1)/2
    ctx.fillStyle = f<.32 ? '#b6b2ff' : f<.68 ? '#829cff' : '#7ef3df'
    for (const {x,env,radius} of points) {
      const wave = env*(.63*Math.cos(6*radius-time)+.32*Math.sin(5*x+3*z+time))
      const y = 2*Math.round((wave+1)*levels/2)/levels-1
      const u = .97*x-.41*z, v = .19*x+.42*z-y*.71
      ctx.globalAlpha = (.3+.7*Math.min(1,env*2.4))*(.74+.25*Math.cos(5*x+z-time))
      const size = (.008+.007*f+.009*env)
      ctx.fillRect(u,v,size,size)
      if(y>.28) {
        ctx.fillStyle = '#efffff'
        ctx.fillRect(u,v,size,size)
        ctx.fillStyle = f<.32 ? '#b6b2ff' : f<.68 ? '#829cff' : '#7ef3df'
      }
    }
  }
  ctx.restore()
}
function animate(now) {
  if(now-last>40) {
    time+=Math.min(60,now-last)*.00052
    last=now
    draw()
  }
  frame=requestAnimationFrame(animate)
}
function sync() {
  cancelAnimationFrame(frame)
  draw()
  if(visible&&!reduced.matches&&!document.hidden) frame=requestAnimationFrame(animate)
}
new ResizeObserver(()=>{
  const ratio=Math.min(devicePixelRatio,2)
  width=canvas.clientWidth
  height=canvas.clientHeight
  canvas.width=Math.round(width*ratio)
  canvas.height=Math.round(height*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  draw()
}).observe(canvas)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas)
reduced.addEventListener('change',sync)
document.addEventListener('visibilitychange',sync)
const buttons=document.querySelectorAll('.levels button')
buttons.forEach(btn=>btn.onclick=()=>{
  levels=2**parseInt(btn.textContent,10)-1
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(btn===b)))
  draw()
})
