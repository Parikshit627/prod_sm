import { useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

/**
 * Runs a page's existing print/generate function when the Report Generation
 * tab sends the user here with autoGenerate=1, then returns to the report list.
 */
export function useAutoGenerateReport(
  printDocument: () => void | Promise<void>,
  activeSubTab?: string,
  setSubTab?: (tab: string) => void,
  ready = true,
) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const started = useRef(false);
  const printRef = useRef(printDocument);
  printRef.current = printDocument;

  useEffect(() => {
    if (searchParams.get("autoGenerate") !== "1") return;

    const requestedSubTab =
      searchParams.get("prelimTab") ||
      searchParams.get("annexureTab") ||
      searchParams.get("scheduleTab");

    if (requestedSubTab && setSubTab && activeSubTab !== requestedSubTab) {
      setSubTab(requestedSubTab);
      return;
    }

    if (started.current) return;
    if (!ready) return;
    started.current = true;

    const timer = window.setTimeout(async () => {
      (window as any).__CATTLE_AUTO_REPORT_GENERATION__ = true;
      try {
        await printRef.current();
      } catch (error) {
        console.error("[ReportGeneration] Auto generation failed:", error);
      } finally {
        (window as any).__CATTLE_AUTO_REPORT_GENERATION__ = false;

        if (searchParams.get("iframe") === "1") {
          window.parent.postMessage(
            { type: "CATTLE_REPORT_GENERATED" },
            window.location.origin,
          );
          return;
        }

        const next = new URLSearchParams(searchParams.toString());
        next.delete("autoGenerate");
        next.delete("prelimTab");
        next.delete("annexureTab");
        next.delete("scheduleTab");
        next.set("tab", "Report Generation");
        navigate(`?${next.toString()}`, { replace: true });
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [searchParams, activeSubTab, setSubTab, navigate, ready]);
}
