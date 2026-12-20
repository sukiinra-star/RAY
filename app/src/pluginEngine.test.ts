import {describe,it,expect,vi} from 'vitest'
import {fetchRepo,normalizeNovel} from './pluginEngine'

describe('repo LNReader',()=>{
 it('menerima array manifest',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>[{id:'p',name:'Plugin',site:'https://example.invalid',lang:'id',version:'1.0.0',url:'https://example.invalid/p.js'}]}))
  await expect(fetchRepo('https://example.invalid/plugins.json')).resolves.toHaveLength(1)
  vi.unstubAllGlobals()
 })
 it('menolak manifest non-array',async()=>{
  vi.stubGlobal('fetch',vi.fn().mockResolvedValue({ok:true,json:async()=>({plugins:[]})}))
  await expect(fetchRepo('https://example.invalid/plugins.json')).rejects.toThrow('array')
  vi.unstubAllGlobals()
 })
})

describe('normalisasi novel',()=>{
 it('menambahkan identitas sumber',()=>{
  expect(normalizeNovel({name:'Tes',path:'/tes'},'Sumber').id).toBe('Sumber:/tes')
 })
})
