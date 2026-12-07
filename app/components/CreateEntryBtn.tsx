"use client";

import { useFormStatus } from "react-dom";
import Icon from "./Icon";

export default function CreateEntryBtn() {
  const { pending } = useFormStatus();

  return (
    <button className="button button-primary" type="submit" disabled={pending}>
      <Icon name="plus" size={18} /> {pending ? "Creating entry…" : "New entry"}
    </button>
  );
}
