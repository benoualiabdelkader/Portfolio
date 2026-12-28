import { Icon } from "./Icon";
/** A tool with its official logo, drawn in the page's own colour, or with an icon when it has none. */
export const Tool = ({ name, icon }: { name: string; icon: string }) => <li>{icon.startsWith("tool:") ? <i className="brand" style={{ maskImage: `url(./logos/tools/${icon.slice(5)}.svg)` }} aria-hidden="true" /> : <Icon n={icon} fill />}{name}</li>;
