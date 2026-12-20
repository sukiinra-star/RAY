import {NavLink, Route, Routes, useNavigate, useParams} from 'react-router-dom'
import {useEffect, useState, type ReactNode} from 'react'
import {db} from './db'
import {executePlugin, fetchRepo, normalizeNovel} from './pluginEngine'
import type {Novel, PluginMeta} from './types'

const nav = [
  ['/', 'Beranda'], ['/explore','Explore'], ['/ray','Ray'], ['/koleksi','Koleksi'], ['/profil','Profil']
] as const

function Shell({children}:{children:ReactNode}) {
  return <div className="app-shell"><main>{children}</main><nav className="bottom-nav">
    {nav.map(([to,label]) => <NavLink key={to} to={to} className={({isActive})=>isActive?'active':''}>
      {label==='Ray' ? <b className="ray-orb">龍</b> : label}
    </NavLink>)}
  </nav></div>
}

function Page({title,children}:{title:string; children:ReactNode}) {
  return <section className="page"><h1>{title}</h1>{children}</section>
}

function Home() { return <Shell><Page title="Beranda">
  <div className="hero"><small>RAYvel</small><h2>Istana cerita menunggumu</h2></div>
  <div className="chips"><button>Kultivasi</button><button>Romansa</button><button>Fantasi</button></div>
  <h3>Lanjutkan membaca</h3><div className="empty">Belum ada riwayat baca.</div>
  <h3>Update terbaru</h3><div className="empty">Tambahkan repo di Sumber untuk memuat novel.</div>
</Page></Shell> }

function Explore() {
  const [plugins,setPlugins]=useState<PluginMeta[]>([])
  const [novels,setNovels]=useState<Novel[]>([])
  const [query,setQuery]=useState('')
  useEffect(()=>{db.plugins.toArray().then(ps=>setPlugins(ps))},[])
  async function search() {
    const results=await Promise.allSettled(plugins.map(async p=>{
      const r=await executePlugin(p,'searchNovels',[query,1])
      return r.data && Array.isArray(r.data)? (r.data as any[]).map(n=>normalizeNovel(n,p.name)):[]
    }))
    setNovels(results.flatMap(r=>r.status==='fulfilled'?r.value:[]))
  }
  return <Shell><Page title="Explore">
    <div className="search"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari novel"/><button onClick={search}>Cari</button></div>
    {plugins.length===0 && <div className="empty">Belum ada plugin terpasang.</div>}
    <div className="source-tabs"><button>Semua</button>{plugins.map(p=><button key={p.id}>{p.name}</button>)}</div>
    <div className="grid">{novels.map(n=><NovelCard key={n.id} novel={n}/>)}</div>
  </Page></Shell>
}

function NovelCard({novel}:{novel:Novel}) {
  const navigate=useNavigate()
  return <button className="novel-card" onClick={()=>navigate(`/novel/${encodeURIComponent(novel.id)}`)}>
    {novel.cover?<img src={novel.cover} alt="" />:<div className="cover">R</div>}<b>{novel.name}</b><small>{novel.source}</small>
  </button>
}

function Detail() {
  const {id}=useParams(); const navigate=useNavigate()
  return <Shell><Page title="Detail novel">
    <div className="detail"><div className="cover large">R</div><div><p><b>{decodeURIComponent(id||'')}</b></p><p>Data dimuat dari plugin terpasang.</p>
    <button onClick={()=>navigate('/reader/chapter-1')}>Lanjut Baca</button></div></div>
  </Page></Shell>
}

function Reader() {
  const [translation,setTranslation]=useState(false)
  return <Shell><Page title="Reader">
    <div className="reader-tools"><button onClick={()=>setTranslation(v=>!v)}>{translation?'Terjemahan':'Asli'}</button><button>Aa</button></div>
    <article className="reader-text"><p>RAYvel belum memiliki isi konten. Tambahkan plugin dan pilih bab dari sumber yang kamu percaya.</p>
    {translation && <p className="translation">Terjemahan akan muncul di sini dari cache/provider.</p>}</article>
  </Page></Shell>
}

function Sources() {
  const [url,setUrl]=useState(''); const [repos,setRepos]=useState<string[]>([])
  const [plugins,setPlugins]=useState<PluginMeta[]>([]); const [message,setMessage]=useState('')
  useEffect(()=>{db.repos.toArray().then(r=>setRepos(r.map(x=>x.url)));db.plugins.toArray().then(setPlugins)},[])
  async function addRepo() {
    try {
      const metas=await fetchRepo(url)
      await db.repos.put({id:url,url}); await db.plugins.bulkPut(metas.map(p=>({...p,code:''})))
      setRepos(r=>[...r,url]);setPlugins(metas);setMessage(`${metas.length} plugin ditemukan`)
    } catch(e){setMessage(e instanceof Error?e.message:String(e))}
  }
  return <Page title="Sumber">
    <div className="warning">Pasang hanya dari repo yang kamu percaya. RAYvel tidak menyediakan atau menjamin konten. Hormati hak cipta.</div>
    <div className="search"><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="URL repo JSON"/><button onClick={addRepo}>Tambah repo</button></div>
    {message && <p role="status">{message}</p>}
    <h3>Repo</h3>{repos.map(r=><div className="row" key={r}>{r}</div>)}
    <h3>Plugin</h3>{plugins.sort((a,b)=>a.lang.localeCompare(b.lang)).map(p=><div className="row" key={p.id}>
      {p.iconUrl && <img src={p.iconUrl} alt="" />}<div><b>{p.name}</b><small>{p.lang} · v{p.version}</small></div><button>Pasang</button>
    </div>)}
  </Page>
}

function Ray() { return <Shell><Page title="Ray">
  <div className="ray-chat"><b className="ray-orb large-orb">龍</b><p>Ray siap membantu, Kakak. Kuota 3/3.</p></div>
  <div className="chips"><button>Trending hari ini</button><button>Statistik saya</button><button>Rekap alur cerita</button></div>
  <div className="chat"><input placeholder="Tanya Ray…"/><button>Kirim</button></div>
</Page></Shell> }

function Collection() { return <Shell><Page title="Koleksi">
  <div className="tabs"><button>Bookmark</button><button>Riwayat</button><button>Unduhan</button></div>
  <div className="empty">Belum ada koleksi.</div>
</Page></Shell> }

function Profile() { return <Shell><Page title="Profil">
  <div className="rank">Rakyat Jelata</div><p>0 menit baca</p>
  <h3>Statistik</h3><div className="stats"><b>0<small>Bab</small></b><b>0<small>Novel</small></b><b>0<small>Menit</small></b></div>
  <h3>Misi harian</h3><div className="empty">Belum ada misi aktif.</div>
  <button className="full">Pengaturan</button>
</Page></Shell> }

export default function App(){
  return <Routes>
    <Route path="/" element={<Home/>}/><Route path="/explore" element={<Explore/>}/><Route path="/sources" element={<Sources/>}/>
    <Route path="/ray" element={<Ray/>}/><Route path="/koleksi" element={<Collection/>}/><Route path="/profil" element={<Profile/>}/>
    <Route path="/novel/:id" element={<Detail/>}/><Route path="/reader/:chapter" element={<Reader/>}/>
  </Routes>
}
