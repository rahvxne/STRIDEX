"use client"
import { useEffect, useRef, useState } from "react"
import { Download, Share, EllipsisVertical } from "lucide-react"
import { Modal } from "./showcase"

function platform(){
  const ua=navigator.userAgent
  if(/iPad|iPhone|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1))return "iPhone"
  return /Android/.test(ua)?"Android":"Desktop"
}

export function useInstallation(){
  const deferred=useRef(null)
  const [installed,setInstalled]=useState(false)
  const [help,setHelp]=useState("")
  useEffect(()=>{
    const standalone=window.matchMedia("(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)")
    const check=()=>setInstalled(standalone.matches||navigator.standalone===true)
    const capture=e=>{e.preventDefault();deferred.current=e}
    const done=()=>{deferred.current=null;setInstalled(true);setHelp("")}
    check()
    window.addEventListener("beforeinstallprompt",capture)
    window.addEventListener("appinstalled",done)
    standalone.addEventListener?.("change",check)
    if(window.isSecureContext&&"serviceWorker" in navigator){
      navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).catch(()=>{})
    }
    return ()=>{
      window.removeEventListener("beforeinstallprompt",capture)
      window.removeEventListener("appinstalled",done)
      standalone.removeEventListener?.("change",check)
    }
  },[])
  async function install(){
    const event=deferred.current
    if(event){
      deferred.current=null
      try{
        await event.prompt()
        const answer=await event.userChoice
        if(answer.outcome==="accepted")setInstalled(true)
        return
      }catch{ /* The browser can expire a previously captured prompt. */ }
    }
    setHelp(platform())
  }
  return {installed,install,help,setHelp}
}

export function InstallGuide({device,select}){
  if(!device)return null
  return <Modal close={()=>select("")}>
    <div className="inst">
      <img src="/icon-180.png" width="66" height="66" alt=""/>
      <h3>Install STRIDEX</h3>
      <div className="switch">
        {["iPhone","Android","Desktop"].map(d=><button key={d} aria-pressed={device===d} onClick={()=>select(d)}>{d}</button>)}
      </div>
      {device==="iPhone"?<ol>
        <li>Open this page in Safari.</li>
        <li>Tap <Share size={17}/> Share and choose <b>Add to Home Screen</b>.</li>
        <li>If shown, turn on <b>Open as Web App</b>. Tap <b>Add</b>.</li>
      </ol>:device==="Android"?<ol>
        <li>Open this page in Chrome.</li>
        <li>Tap <EllipsisVertical size={17}/> and look for <b>Install app</b> or <b>Add to Home screen</b>.</li>
        <li>Choose <b>Install</b> and confirm.</li>
      </ol>:<ol>
        <li>In Chrome or Edge, look for the <Download size={17}/> install icon in the address bar or the install option in the browser menu.</li>
        <li>Select <b>Install</b> to open STRIDEX in its own window.</li>
        <li>On a Mac using Safari, choose <b>File</b>, then <b>Add to Dock</b>.</li>
      </ol>}
      <p>Open the HTTPS link directly in your browser. An internet connection is required to load and save workouts.</p>
    </div>
  </Modal>
}
