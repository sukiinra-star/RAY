type PluginRequest = {code:string; operation:string; args:unknown[]; plugin:any}

self.onmessage = async (event:MessageEvent<PluginRequest>) => {
  const {code, operation, args, plugin} = event.data
  try {
    // LNReader plugins are commonly IIFE/CommonJS modules. We expose a minimal
    // module scope and controlled fetch bridge; DOM/storage APIs are unavailable.
    const moduleValue:any = {exports:{}}
    const safeFetch = async (input:string, init?:RequestInit) => {
      const response = await fetch(input, init)
      return {status:response.status, ok:response.ok, text:()=>response.text(), json:()=>response.json()}
    }
    const sandbox = {
      module:moduleValue, exports:moduleValue.exports,
      console, fetch:safeFetch,
      setTimeout, clearTimeout,
    }
    const fn = new Function('module','exports','fetch','plugin','console','setTimeout','clearTimeout',
      `"use strict";\n${code}\n//# sourceURL=rayvel-plugin:${plugin.id}.js`)
    fn(moduleValue, moduleValue.exports, safeFetch, plugin, console, setTimeout, clearTimeout)
    const api = moduleValue.exports.default || moduleValue.exports
    const method = api?.[operation] || api?.plugin?.[operation]
    if (typeof method !== 'function') throw new Error(`Operasi plugin "${operation}" tidak tersedia`)
    const data = await method.apply(api, args)
    self.postMessage({ok:true, data})
  } catch (error) {
    self.postMessage({ok:false, error:error instanceof Error ? error.message : String(error)})
  }
}
