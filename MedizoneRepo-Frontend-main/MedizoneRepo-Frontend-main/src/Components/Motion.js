import React from "react";
import { motion, useReducedMotion } from "framer-motion";
const ease = [0.22, 1, 0.36, 1];
export const MotionPage = ({ children, className = "" }) => {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return <motion.div className={className} initial={{opacity:0,y:16,filter:"blur(6px)"}} animate={{opacity:1,y:0,filter:"blur(0px)"}} exit={{opacity:0,y:-10}} transition={{duration:.45,ease}}>{children}</motion.div>;
};
export const MotionFade = ({ children, delay = 0, className = "" }) => {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return <motion.div className={className} initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,margin:"-30px"}} transition={{duration:.5,delay,ease}}>{children}</motion.div>;
};
export const stagger = { animate: { transition: { staggerChildren: .08 } } };
export const item = { initial: { opacity:0, y:14 }, animate: { opacity:1, y:0, transition:{duration:.45,ease} } };
