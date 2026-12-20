import Dexie, { type Table } from 'dexie'
import type { PluginMeta, Novel } from './types'

export class RayvelDB extends Dexie {
  repos!: Table<{id:string; url:string}>
  plugins!: Table<PluginMeta & {code:string}>
  novels!: Table<Novel & {novelId:string}>
  translations!: Table<{key:string; text:string; updated:number}>
  reading!: Table<{novelId:string; chapterPath:string; position:number; updated:number}>

  constructor() {
    super('rayvel')
    this.version(1).stores({
      repos: 'id,url',
      plugins: 'id,url,lang,name',
      novels: 'novelId,source,name',
      translations: 'key',
      reading: 'novelId,chapterPath,updated',
    })
  }
}
export const db = new RayvelDB()

