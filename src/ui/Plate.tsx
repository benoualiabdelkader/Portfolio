/** An official logo on a light plate, so its own colours stay true. Without a logo, plain letters. */
export const Plate = ({ logo, mono, wide }: { logo?: string; mono?: string; wide?: boolean }) => <span className={`plate ${wide ? "wide" : ""} ${logo ? "" : "mono"}`}>{logo ? <img src={`./logos/${logo}`} alt="" loading="lazy" /> : <b aria-hidden="true">{mono}</b>}</span>;
