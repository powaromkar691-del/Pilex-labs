"use client";
import {motion,useReducedMotion} from "framer-motion";
export function Reveal({children}:{children:React.ReactNode}){
 const reduceMotion=useReducedMotion();
 return <motion.div data-framer-reveal initial={reduceMotion?false:{opacity:0,y:22}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={reduceMotion?{duration:0}:{duration:.6,ease:[.22,1,.36,1]}}>{children}</motion.div>;
}