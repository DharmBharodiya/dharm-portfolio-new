/**
 * The intro's stage lives in <html data-intro>, so CSS can react to it:
 *   wait    set before the first paint: cover the page until React is ready
 *   play    counting
 *   reveal  fading out while the headline slides in
 *   done    finished; removed when leaving Home
 * No attribute means no intro, which is also what visitors without JS get.
 */
export type IntroStage = "wait" | "play" | "reveal" | "done";

/**
 * Runs inline in <head>, like the theme script. The intro plays once per tab
 * session, on Home, unless the link points at a section or motion is reduced.
 * If React never starts, the page is uncovered after ten seconds.
 */
export const introScript = `(function(){try{if(location.pathname!=="/"||location.hash||matchMedia("(prefers-reduced-motion: reduce)").matches||sessionStorage.getItem("intro"))return;sessionStorage.setItem("intro","1");var d=document.documentElement;d.setAttribute("data-intro","wait");setTimeout(function(){if(d.getAttribute("data-intro")==="wait")d.setAttribute("data-intro","done")},10000)}catch(e){}})()`;
