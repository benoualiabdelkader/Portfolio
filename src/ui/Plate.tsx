import { Icon } from "./Icon";
/** An official logo on a light plate, so its own colours stay true. Without a logo, an icon on burgundy. */
export const Plate = ({ logo, icon, wide }: { logo?: string; icon?: string; wide?: boolean }) => <span className={`plate ${wide ? "wide" : ""} ${logo ? "" : "drawn"}`}>{logo ? <img src={`./logos/${logo}`} alt="" loading="lazy" /> : <Icon n={icon!} fill />}</span>;
