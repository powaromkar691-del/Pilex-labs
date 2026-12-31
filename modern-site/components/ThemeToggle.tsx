"use client";
import {useEffect,useState} from "react";
import {Moon,Sun} from "lucide-react";

type Theme = "dark" | "light";

function readTheme():Theme {
  try {
    return localStorage.getItem("knotframe-theme") === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

export function ThemeToggle(){
  const [dark,setDark]=useState(true);

  useEffect(()=>{
    const theme=readTheme();
    setDark(theme==="dark");
    document.documentElement.dataset.theme=theme;

    const syncTheme=(event:StorageEvent)=>{
      if(event.key!=="knotframe-theme")return;
      const next:Theme=event.newValue==="light"?"light":"dark";
      document.documentElement.dataset.theme=next;
      setDark(next==="dark");
    };
    window.addEventListener("storage",syncTheme);
    return()=>window.removeEventListener("storage",syncTheme);
  },[]);

  const toggle=()=>{
    const next=!dark;
    const apply=()=>{document.documentElement.dataset.theme=next?"dark":"light"};
    setDark(next);
    // Cross-fade the whole page where the browser supports it.
    const still=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(!still&&document.startViewTransition)document.startViewTransition(apply);
    else apply();
    try {
      localStorage.setItem("knotframe-theme",next?"dark":"light");
    } catch {
      // The current tab still changes theme when storage is unavailable.
    }
  };

  return <button type="button" className="icon-button" onClick={toggle}
    aria-label={dark?"Switch to light mode":"Switch to dark mode"}
    aria-pressed={dark} title={dark?"Light mode":"Dark mode"}>
    {dark?<Sun size={19}/>:<Moon size={19}/>}
  </button>;
}