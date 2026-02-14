(() => {
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  // -------- Profile Gate (ALL PAGES)
  const profileScreen = $("#profileScreen");
  const profileIcon = $("#profileIcon");
  const appContent = $("#appContent");

  const entered = localStorage.getItem("loveflix_entered") === "1";

  if (profileScreen && profileIcon && appContent) {
    if (!entered) {
      profileScreen.style.display = "flex";
      appContent.style.filter = "blur(10px)";
      appContent.style.pointerEvents = "none";
    } else {
      profileScreen.style.display = "none";
      appContent.style.filter = "";
      appContent.style.pointerEvents = "";
    }

    profileIcon.addEventListener("click", () => {
      localStorage.setItem("loveflix_entered", "1");
      profileScreen.style.display = "none";
      appContent.style.filter = "";
      appContent.style.pointerEvents = "";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // -------- Active Nav highlight
  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  $$("[data-nav]").forEach(a => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href.endsWith(path)) a.classList.add("active");
  });

  // -------- Hamburger Menu
  const menuBtn = $("#menuBtn");
  const mobileNav = $("#mobileNav");

  const closeMobileNav = () => {
    if (!mobileNav || !menuBtn) return;
    mobileNav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  };

  if (menuBtn && mobileNav) {
    menuBtn.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    // Close menu when clicking any link inside
    mobileNav.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => closeMobileNav());
    });

    // Close menu when clicking outside
    document.addEventListener("click", (e) => {
      const clickedInside = mobileNav.contains(e.target) || menuBtn.contains(e.target);
      if (!clickedInside) closeMobileNav();
    });

    window.addEventListener("resize", () => {
      // If user rotates or resizes bigger, close mobile drawer
      closeMobileNav();
    });
  }

  // -------- Modal (Image + Fullscreen Video + Back Button)
  const modal = $("#modal");
  const modalImg = $("#modalImg");
  const modalTitle = $("#modalTitle");
  const modalHeading = $("#modalHeading");
  const modalDesc = $("#modalDesc");
  const closeBtn = $("#closeBtn");

  const videoWrap = $("#videoWrap");
  const videoPlayer = $("#videoPlayer");
  const videoSource = $("#videoSource");
  const backBtn = $("#backBtn");

  const setFullscreenVideoMode = (on) => {
    if (!modal) return;
    modal.classList.toggle("video-fullscreen", !!on);
  };

  const hideBack = () => { if (backBtn) backBtn.style.display = "none"; };
  const showBack = () => { if (backBtn) backBtn.style.display = "block"; };

  const resetVideo = () => {
    if (videoPlayer) {
      videoPlayer.pause();
      videoPlayer.currentTime = 0;
      videoPlayer.onended = null;
    }
    if (videoSource) videoSource.src = "";
    hideBack();
  };

  const showImage = (imgSrc = "") => {
    setFullscreenVideoMode(false);
    resetVideo();

    if (videoWrap) videoWrap.style.display = "none";
    if (modalImg) {
      modalImg.style.display = "block";
      modalImg.src = imgSrc;
    }
  };

  const showVideo = async (videoSrc) => {
    setFullscreenVideoMode(true);

    if (modalImg) {
      modalImg.style.display = "none";
      modalImg.src = "";
    }
    if (videoWrap) videoWrap.style.display = "block";

    if (videoSource) videoSource.src = videoSrc;

    if (videoPlayer) {
      hideBack();
      videoPlayer.load();

      videoPlayer.onended = () => showBack();

      try {
        await videoPlayer.play();
      } catch (e) {}
    }
  };

  const openModal = ({ img="", video=null, title="Preview", heading="Preview", desc="" }) => {
    if (!modal) return;

    if (modalTitle) modalTitle.textContent = title;
    if (modalHeading) modalHeading.textContent = heading;
    if (modalDesc) modalDesc.textContent = desc || "A moment worth replaying—again and again.";

    modal.style.display = "flex";
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (video) showVideo(video);
    else showImage(img);
  };

  const closeModal = () => {
    if (!modal) return;

    setFullscreenVideoMode(false);
    resetVideo();

    if (modalImg) {
      modalImg.src = "";
      modalImg.style.display = "block";
    }
    if (videoWrap) videoWrap.style.display = "none";

    modal.style.display = "none";
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  window.LOVEFLIX = { openModal, closeModal };

  if (modal) {
    modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
    closeBtn?.addEventListener("click", closeModal);
    backBtn?.addEventListener("click", closeModal);

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.style.display === "flex") closeModal();
    });
  }

  // Any element with data-modal-img or data-modal-video opens modal
  $$("[data-modal-img], [data-modal-video]").forEach(el => {
    el.addEventListener("click", () => {
      closeMobileNav(); // if opened, close hamburger
      openModal({
        img: el.getAttribute("data-modal-img") || "",
        video: el.getAttribute("data-modal-video"),
        title: el.getAttribute("data-modal-title") || "Preview",
        heading: el.getAttribute("data-modal-heading") || (el.getAttribute("data-modal-title") || "Preview"),
        desc: el.getAttribute("data-modal-desc") || ""
      });
    });
  });

  // -------- Memories Filter
  const filter = $("#memFilter");
  if (filter) {
    const apply = () => {
      const v = filter.value;
      $$(".mem").forEach(m => {
        const tag = m.getAttribute("data-tag") || "all";
        m.style.display = (v === "all" || v === tag) ? "" : "none";
      });
    };
    filter.addEventListener("change", apply);
    apply();
  }

  // -------- Home buttons
  const playBtn = $("#playBtn");
  const infoBtn = $("#infoBtn");

  if (playBtn) {
    playBtn.addEventListener("click", () => openModal({
      video: "videos/trailer.mp4",
      title: "Now Playing",
      heading: "The Art of Us",
      desc: "Press play and relive the moments—scene by scene, smile by smile."
    }));
  }

  if (infoBtn) {
    infoBtn.addEventListener("click", () => openModal({
      img: "images/cover.jpg",
      title: "More Info",
      heading: "The Art of Us",
      desc: "A collection of chapters and memories—because our story deserves its own streaming platform."
    }));
  }

  // -------- Switch Profile (go back to profile chooser)
  const switchBtn = $("#switchProfileBtn");          // desktop button
  const switchBtnMobile = $("#switchProfileBtnMobile"); // mobile drawer button

  const doSwitchProfile = () => {
    localStorage.removeItem("loveflix_entered");
    closeMobileNav();
    if (window.LOVEFLIX?.closeModal) window.LOVEFLIX.closeModal();
    if (profileScreen && appContent) {
      profileScreen.style.display = "flex";
      appContent.style.filter = "blur(10px)";
      appContent.style.pointerEvents = "none";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (switchBtn) switchBtn.addEventListener("click", doSwitchProfile);
  if (switchBtnMobile) switchBtnMobile.addEventListener("click", doSwitchProfile);
})();
