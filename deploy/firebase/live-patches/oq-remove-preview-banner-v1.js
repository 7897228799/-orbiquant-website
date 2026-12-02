
(function(){
  const pattern = /^Official\s*App\s*(?:Coming\s*Soon|Unavailable)?\s*[??|??-]?\s*Website\s*Preview\s*Only$/i;

  let pending = false;

  function hideBanner() {
    pending = false;

    for(const el of document.body.querySelectorAll("*")) {
      if(el.matches("script,style,input,textarea")) continue;

      const value = (el.textContent || "")
        .replace(/\s+/g," ").trim();

      const matched = value.length < 100 &&
        pattern.test(value);

      if(matched) {
        el.style.setProperty("display","none","important");
        el.setAttribute("data-oq-banner-hidden","1");
      } else if(el.hasAttribute("data-oq-banner-hidden")) {
        el.style.removeProperty("display");
        el.removeAttribute("data-oq-banner-hidden");
      }
    }
  }

  function schedule() {
    if(pending) return;
    pending = true;
    requestAnimationFrame(hideBanner);
  }

  new MutationObserver(schedule).observe(document.body,{
    childList:true,
    subtree:true,
    characterData:true
  });

  schedule();
})();
