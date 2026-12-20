import {useEffect,useMemo,useState} from 'react'
import QRCode from 'qrcode'
import {marked} from 'marked'
import DOMPurify from 'dompurify'

// Ganti dengan pemilik/repo rilis resmi sebelum deploy.
const OWNER='OWNER'
const REPO='REPO'
const RELEASES_API=`https://api.github.com/repos/${OWNER}/${REPO}/releases/latest`
const RELEASES_URL=`https://github.com/${OWNER}/${REPO}/releases`
type Asset={name:string;browser_download_url:string;size:number;download_count:number}
type Release={tag_name:string;published_at:string;body:string;html_url:string;assets:Asset[]}

export default function App(){
  const [release,setRelease]=useState<Release|null>(null)
  const [failed,setFailed]=useState(false)
  const [checksum,setChecksum]=useState('')
  const [qr,setQr]=useState('')
  const [copied,setCopied]=useState(false)
  const [installEvent,setInstallEvent]=useState<any>(null)
  const [platform,setPlatform]=useState('')
  useEffect(()=>{
    const cached=sessionStorage.getItem('rayvel-release')
    if(cached){try{setRelease(JSON.parse(cached))}catch{sessionStorage.removeItem('rayvel-release')}}
    fetch(RELEASES_API,{headers:{Accept:'application/vnd.github+json'}}).then(async r=>{
      if(!r.ok) throw new Error(String(r.status)); const data=await r.json();setRelease(data);sessionStorage.setItem('rayvel-release',JSON.stringify(data))
    }).catch(()=>setFailed(true))
  },[])
  useEffect(()=>{
    const ua=navigator.userAgent
    setPlatform(/Win/.test(ua)?'Windows':/Mac/.test(ua)?'macOS':/Android/.test(ua)?'Android':/Linux/.test(ua)?'Linux':'Lainnya')
  },[])
  useEffect(()=>{const h=(e:any)=>{e.preventDefault();setInstallEvent(e)};window.addEventListener('beforeinstallprompt',h);return()=>window.removeEventListener('beforeinstallprompt',h)},[])
  const apk=release?.assets.find(a=>a.name.toLowerCase().endsWith('.apk'))
  const sha=release?.assets.find(a=>a.name.toLowerCase().endsWith('.sha256'))
  useEffect(()=>{
    if(!apk)return
    QRCode.toDataURL(apk.browser_download_url,{width:180,margin:1}).then(setQr).catch(()=>setQr(''))
  },[apk])
  useEffect(()=>{
    if(!sha)return
    fetch(sha.browser_download_url).then(r=>r.ok?r.text():'').then(setChecksum).catch(()=>setChecksum(''))
  },[sha])
  const changelog=useMemo(()=>DOMPurify.sanitize(marked.parse(release?.body||'') as string),[release])
  async function installPwa(){if(installEvent){await installEvent.prompt();setInstallEvent(null)}}
  async function copy(){await navigator.clipboard.writeText(checksum.trim().split(/\s+/)[0]);setCopied(true);setTimeout(()=>setCopied(false),1500)}
  const download=apk?.browser_download_url
  return <div>
    <header className="hero"><div className="dragon" aria-hidden="true">龍</div><div><p className="eyebrow">PEMBACA NOVEL</p><h1>RAYvel</h1><p className="tagline">Pusaka cerita, menerjemah dunia imajinasi.</p>
      {download?<a className="cta" href={download}>Unduh APK</a>:<a className="cta" href={RELEASES_URL}>Buka halaman Releases</a>}
      {release&&<small>v{release.tag_name} · {new Date(release.published_at).toLocaleDateString('id-ID')} · {apk?formatSize(apk.size):''} · {apk?.download_count??0} unduhan</small>}
      {failed&&!release&&<small>API GitHub tidak tersedia atau terkena limit. <a href={RELEASES_URL}>Gunakan fallback Releases.</a></small>}
    </div></header>
    <main>
      {apk&&sha&&<section><h2>Integritas unduhan</h2><code>{checksum||'Memuat checksum…'}</code><button onClick={copy}>{copied?'Tersalin':'Salin checksum'}</button><p>Cocokkan checksum sebelum memasang.</p></section>}
      <section><h2>Pasang dalam 4 langkah</h2><ol className="steps"><li>Unduh APK.</li><li>Buka file unduhan.</li><li>Android 8+: izinkan <b>Pasang dari sumber tidak dikenal</b> untuk browser/Files; Android 14+ berikan izin per aplikasi bila diminta.</li><li>Ketuk Pasang. Jika Play Protect menampilkan peringatan, tinjau detail sebelum melanjutkan.</li></ol></section>
      <section><h2>Persyaratan</h2><p>Android minimum: 8.0 (API 26). Arsitektur: arm64-v8a dan armeabi-v7a bila tersedia. Ruang kosong disarankan minimal 200 MB.</p></section>
      {download&&<section className="qr"><h2>Pindai dari HP lain</h2>{qr&&<img src={qr} alt="QR tautan unduhan APK"/>}</section>}
      <section><h2>Platform lain</h2><div className="platforms">
        <button onClick={installPwa}>Pasang PWA</button>
        <details><summary>Instruksi iOS / Safari</summary><p>Sentuh bagikan → Tambah ke Layar Utama.</p></details>
        <div>{['Windows','macOS','Linux'].map(os=><button key={os} className={platform===os?'spotlight':''}>Desktop {os} (jika tersedia)</button>)}</div>
      </div></section>
      <section><h2>Fitur unggulan</h2><div className="features"><b>Sumber lewat plugin</b><b>Penerjemah ke Indonesia</b><b>Asisten Ray</b><b>Baca offline</b></div></section>
      <section><h2>Riwayat versi</h2>{release?<div className="markdown" dangerouslySetInnerHTML={{__html:changelog||'<p>Tidak ada changelog.</p>'}}/>:<p><a href={RELEASES_URL}>Lihat rilis</a></p>}</section>
      <section><h2>FAQ</h2>
        <details><summary>Apakah RAYvel aman?</summary><p>Periksa sumber, checksum, dan izin. Keamanan akhir bergantung pada aplikasi, repo plugin, dan situs tujuan.</p></details>
        <details><summary>Kenapa tidak di Play Store?</summary><p>Kebijakan distribusi atau pilihan pengembang dapat mencegah distribusi melalui Play Store.</p></details>
        <details><summary>Apakah RAYvel menyediakan novel?</summary><p>Tidak. RAYvel adalah pembaca dan tidak menyediakan atau meng-host konten novel.</p></details>
        <details><summary>Bagaimana menambah repo plugin?</summary><p>Buka Sumber, masukkan URL file JSON repo yang dipercaya, lalu tinjau dan pasang plugin.</p></details>
        <details><summary>Bagaimana memperbarui?</summary><p>Unduh rilis baru atau perbarui aplikasi/PWA; pembaruan plugin dilakukan dari layar Sumber.</p></details>
      </section>
      <a className="issue" href={`https://github.com/${OWNER}/${REPO}/issues`}>Laporkan masalah</a>
    </main>
    <footer>RAYvel hanya aplikasi pembaca. Tidak menyediakan atau meng-host konten. Pasang plugin hanya dari repo yang kamu percaya dan hormati hak cipta.</footer>
  </div>
}

function formatSize(bytes:number){return bytes>=1024*1024?`${(bytes/1024/1024).toFixed(1)} MB`:`${Math.ceil(bytes/1024)} KB`}
