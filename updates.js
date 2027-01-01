'use strict'
;(() => {
  const sw = navigator.serviceWorker
  const supported = Boolean(sw && location.protocol !== 'file:')
  const statusKey = 'neko-update-check'
  const versionKey = 'neko-version'
  const banner = document.getElementById('releaseBanner')
  let checking = false
  let pending = null
  let checked = ''
  let message = 'まだ確認していません'
  let registration
  let applying = false

  function render() {
    const ready = Boolean(pending)
    const inQuiz = page === 'quiz'
    banner.hidden = !ready || inQuiz
    banner.textContent = ready ? '🎉 Ver. '+pending.version+' の準備ができました　詳細 ›' : ''
    const status = document.getElementById('updateStatus')
    if (!status) return
    status.textContent = ready ? 'Ver. '+pending.version+' に更新できます' : message
    document.getElementById('checkedAt').textContent = checked || '未確認'
    document.getElementById('updateNotes').textContent = ready ? pending.notes : RELEASE.notes
    const check = document.getElementById('checkUpdate')
    check.disabled = checking || !supported
    check.textContent = checking ? '確認中…' : '更新を確認する'
    const apply = document.getElementById('applyUpdate')
    apply.hidden = !ready
    apply.disabled = inQuiz || applying
    apply.textContent = inQuiz ? '冒険を中断してから更新できます' : '今すぐ更新する'
  }

  // Only announce a download when the active worker can serve its entire cache.
  function identify(worker) {
    return new Promise((resolve,reject) => {
      if (!worker) return reject(new Error('No active worker'))
      const channel = new MessageChannel()
      const timer = setTimeout(() => {channel.port1.close();reject(new Error('No reply'))},3000)
      channel.port1.onmessage = event => {
        clearTimeout(timer)
        channel.port1.close()
        resolve(event.data)
      }
      worker.postMessage('release',[channel.port2])
    })
  }

  function rememberRelease(info) {
    if (!info?.version) return
    const parts = info.version.split('.').map(Number)
    const current = RELEASE.version.split('.').map(Number)
    const delta = parts.map((n,i)=> n-current[i]).find(n=>n!==0)
    if (delta > 0) pending = info
    render()
  }

  async function refresh() {
    registration ??= await sw.register('./sw.js',{updateViaCache:'none'})
    if (registration.active && !registration.installing) await registration.update()
    const candidate = registration.installing || registration.waiting
    if (candidate) {
      await new Promise((resolve,reject)=>{
        function progress(){
          if (!['activated','redundant'].includes(candidate.state)) return
          candidate.removeEventListener('statechange',progress)
          if (candidate.state==='activated') resolve()
          else reject(new Error('Incomplete install'))
        }
        candidate.addEventListener('statechange',progress)
        progress()
      })
    }
    const ready = await sw.ready
    const info = await identify(ready.active)
    if (!info?.version) throw new Error('Missing version')
    return info
  }

  async function check() {
    if (checking) return
    if (!supported || !navigator.onLine) {
      message = supported ? 'オフラインです。接続後に再確認します' : 'この環境では更新を確認できません'
      render()
      return
    }
    checking = true
    message = '更新を確認中…'
    render()
    let timer
    try {
      const info = await Promise.race([refresh(), new Promise((_,reject)=>{
        timer = setTimeout(()=>reject(new Error('Timeout')),15000)
      })])
      rememberRelease(info)
      message = info.version === RELEASE.version ? '最新版です' : '配信の切り替え中です。少し待って再確認してください'
      const now = Date.now()
      checked = day(now)+' '+time(now)+'（日本時間）'
      try {localStorage.setItem(statusKey,checked)} catch {}
    } catch {
      message = '確認できませんでした。通信状態を確認して再試行してください'
    } finally {
      clearTimeout(timer)
      checking = false
      render()
    }
  }

  function apply() {
    if (!pending || applying || page==='quiz' || document.querySelector('.showtime')) return
    if (!save()) {
      document.getElementById('updateStatus').textContent='記録を保存できないため、更新を中止しました'
      return
    }
    applying = true
    render()
    location.reload()
  }

  window.nekoUpdates = {render, check, apply}
  try {
    checked = localStorage.getItem(statusKey) || ''
    const previous = localStorage.getItem(versionKey)
    if (previous && previous !== RELEASE.version) toast('Ver. '+RELEASE.version+' に更新しました')
    localStorage.setItem(versionKey,RELEASE.version)
  } catch {}
  if (supported) {
    sw.addEventListener('controllerchange',()=>{
      identify(sw.controller).then(rememberRelease).catch(()=>{})
    })
    document.addEventListener('visibilitychange',()=>{if (!document.hidden) check()})
    window.addEventListener('pageshow',e=>{if(e.persisted) check()})
    window.addEventListener('online',check)
    window.addEventListener('offline',()=>{message='オフラインです。接続後に再確認します';render()})
  }
  check()
})()
