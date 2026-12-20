import type { Chapter, Novel, PluginMeta } from './types'

type PluginResult = { ok:boolean; data?:unknown; error?:string }

// Main-thread adapter for repository/plugin discovery. Execution is delegated to
// a Worker; the worker only receives plugin code and its bridge may fetch URLs.
export async function fetchRepo(url:string): Promise<PluginMeta[]> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Repo gagal dimuat (${res.status})`)
  const data = await res.json()
  if (!Array.isArray(data)) throw new Error('Format repo harus berupa array JSON')
  return data as PluginMeta[]
}

export async function executePlugin(plugin:PluginMeta, operation:string, args:unknown[] = []): Promise<PluginResult> {
  const codeRes = await fetch(plugin.url)
  if (!codeRes.ok) throw new Error(`Plugin gagal diunduh (${codeRes.status})`)
  const code = await codeRes.text()
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./pluginWorker.ts', import.meta.url), { type:'module' })
    const timer = window.setTimeout(() => { worker.terminate(); reject(new Error('Plugin timeout')) }, 20000)
    worker.onmessage = (event) => {
      window.clearTimeout(timer); worker.terminate()
      const result = event.data as PluginResult
      result.ok ? resolve(result) : reject(new Error(result.error || 'Plugin gagal'))
    }
    worker.onerror = () => { window.clearTimeout(timer); worker.terminate(); reject(new Error('Plugin worker error')) }
    worker.postMessage({code, operation, args, plugin})
  })
}

export function normalizeNovel(value:any, source:string):Novel {
  return { id:`${source}:${value.path}`, name:value.name || 'Tanpa judul', path:value.path, cover:value.cover, source,
    author:value.author, status:value.status, genres:value.genres, summary:value.summary,
    chapters:(value.chapters || []) as Chapter[] }
}
