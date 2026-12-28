import { useEffect, useRef } from "react";
import { silk } from "../backdrop";
/** Without WebGL the plain gradient under the canvas stays. */
export function Backdrop() { const ref = useRef<HTMLCanvasElement>(null); useEffect(() => silk(ref.current!), []); return <div className="back" aria-hidden="true"><canvas ref={ref} /></div>; }
