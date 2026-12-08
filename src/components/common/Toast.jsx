import { useCallback, useEffect, useState } from "react";

export function useToast() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return undefined;
    const t = setTimeout(() => setMessage(""), 2600);
    return () => clearTimeout(t);
  }, [message]);
  const toast = useCallback((m) => setMessage(m), []);
  const node = message ? <div className="toast" role="status">{message}</div> : null;
  return [toast, node];
}
