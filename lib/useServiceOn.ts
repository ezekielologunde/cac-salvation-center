"use client";
import { useEffect, useState } from "react";
import { serviceOn } from "@/lib/serviceTimes";

/** The name of the service on now, checked every minute. Null until the page has loaded. */
export function useServiceOn(): string | null {
  const [service, setService] = useState<string | null>(null);
  useEffect(() => {
    const check = () => setService(serviceOn(new Date()));
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);
  return service;
}
