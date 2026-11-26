(() => {
    const toggle = document.querySelector("#autoplay");
    const clips = Array.from(document.querySelectorAll(".demo video"));
    if (!toggle || !clips.length || !("IntersectionObserver" in window)) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let autoplay = !reducedMotion.matches && !navigator.connection?.saveData;
    const visible = new Set();
    const resumeWhenVisible = new Set();

    function play(clip) {
        // Browser power-saving settings can require the visitor to press play.
        clip.play().catch(() => {});
    }

    function setAutoplay(enabled) {
        autoplay = enabled;
        toggle.setAttribute("aria-checked", String(enabled));
        resumeWhenVisible.clear();
        for (const clip of clips) {
            if (enabled && !document.hidden && visible.has(clip)) play(clip);
            else clip.pause();
        }
    }

    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            const clip = entry.target;
            if (entry.isIntersecting && entry.intersectionRatio >= 0.25) {
                visible.add(clip);
                if (autoplay && !document.hidden) play(clip);
            } else {
                visible.delete(clip);
                clip.pause();
            }
        }
    }, { threshold: [0, 0.25] });

    toggle.hidden = false;
    setAutoplay(autoplay);
    clips.forEach(clip => observer.observe(clip));
    toggle.addEventListener("click", () => setAutoplay(!autoplay));
    reducedMotion.addEventListener("change", event => setAutoplay(!event.matches && !navigator.connection?.saveData));
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            for (const clip of clips) {
                if (!clip.paused) resumeWhenVisible.add(clip);
                clip.pause();
            }
        } else {
            for (const clip of resumeWhenVisible) {
                if (visible.has(clip)) play(clip);
            }
            resumeWhenVisible.clear();
        }
    });
})();
