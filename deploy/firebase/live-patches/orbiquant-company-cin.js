
(function () {
    function updateFooter() {
        document.querySelectorAll('footer,[role="contentinfo"]').forEach(function (footer) {
            if (footer.textContent.includes('U62013MP2026PTC088579')) return;

            const line = document.createElement('small');
            line.id = 'orbiquant-company-cin';
            line.textContent = 'CIN: U62013MP2026PTC088579';
            line.style.cssText =
                'display:block;width:100%;font-family:inherit;' +
                'font-size:12px;color:inherit;opacity:.85;' +
                'margin-top:8px;text-align:center;overflow-wrap:anywhere';

            footer.appendChild(line);
        });
    }

    updateFooter();

    new MutationObserver(updateFooter).observe(document.body, {
        childList:true,
        subtree:true
    });
})();
