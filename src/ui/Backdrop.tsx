import { useEffect, useRef } from "react";
import { galaxy } from "../galaxy";
/** Without WebGL the plain gradient under the canvas stays. */
export function Backdrop() { const ref = useRef<HTMLCanvasElement>(null); useEffect(() => galaxy(ref.current!), []); return <div className="back" aria-hidden="true"><canvas ref={ref} /><i /><i /></div>; }
