export type PluginMeta = { id:string; name:string; site:string; lang:string; version:string; url:string; iconUrl?:string; customCSS?:string }
export type Novel = { id:string; name:string; path:string; cover?:string; source:string; author?:string; status?:string; genres?:string[]; summary?:string; chapters?:Chapter[] }
export type Chapter = { name:string; path:string; releaseTime?:string; chapterNumber?:number }

