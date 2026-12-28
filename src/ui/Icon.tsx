export const Icon = ({ n, fill }: { n: string; fill?: boolean }) => <i className={`${fill ? "ph-fill" : "ph-bold"} ph-${n}`} aria-hidden="true" />;
