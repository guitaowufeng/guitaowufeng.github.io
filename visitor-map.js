(() => {
    const live = document.getElementById("map-live");
    function showLiveMap() {
        if (!live.naturalWidth) return;
        document.getElementById("map-snapshot").hidden = true;
        document.getElementById("map-snapshot-date").hidden = true;
        live.hidden = false;
    }
    live.addEventListener("load", showLiveMap, { once: true });
    if (live.complete) showLiveMap();
})();
