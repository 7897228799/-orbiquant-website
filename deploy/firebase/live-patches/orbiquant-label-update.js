
(function(){
  let pending = false;

  function updateLabels() {
    pending = false;

    const walker = document.createTreeWalker(
      document.body, NodeFilter.SHOW_TEXT
    );

    const nodes = [];
    while(walker.nextNode()) nodes.push(walker.currentNode);

    for(const node of nodes) {
      const el = node.parentElement;
      if(!el || el.closest("script,style,textarea,input")) continue;

      const value = node.nodeValue.trim();

      if(value.startsWith("DEMO ONLY") &&
         value.includes("fictional visuals") &&
         value.includes("Historical Net")) {

        node.nodeValue =
          "Historical Backtest - Illustrative Chart";
      }

      if(/^coming\s*soon[.!?]*$/i.test(value)) {
        node.nodeValue =
          el.closest("button,a,[role=button]")
          ? "Unavailable" : "";
      }
    }
  }

  function schedule() {
    if(pending) return;
    pending = true;
    requestAnimationFrame(updateLabels);
  }

  new MutationObserver(schedule).observe(document.body,{
    childList:true,
    subtree:true,
    characterData:true
  });

  schedule();
})();
