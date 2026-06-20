import { Loader2 } from "lucide-react";

export default function LoadingSpinner({ label = "Loading..." }) {
  return (
    <div className="loading-state">
      <Loader2 className="spin" size={32} />
      <p>{label}</p>
    </div>
  );
}
