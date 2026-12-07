import Link from "next/link";
import Icon from "./Icon";

export default function Brand() {
  return (
    <Link className="brand" href="/" aria-label="Daybook home">
      <span className="brand-mark"><Icon name="book" size={20} /></span>
      <span className="brand-wordmark">Daybook<span className="brand-period">.</span></span>
    </Link>
  );
}
