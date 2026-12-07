const header = document.querySelector(".site-header");
const mobileMenuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
const projectNavItem = primaryNavigation?.querySelector(".project-nav-item");
const projectNavToggle = projectNavItem?.querySelector(".project-nav-toggle");
const projectNavMenu = projectNavItem?.querySelector(".project-nav-menu");
const footer = document.querySelector(".site-footer");
const progressBar = document.querySelector("#scroll-progress span");
const hero = document.querySelector(".hero");
const cloudFields = Array.from(document.querySelectorAll(".brand-cloud-field"));
const aboutSection = document.querySelector(".about-section");
const aboutTabList = document.querySelector(".about-tabs");
const aboutTabControls = aboutTabList?.querySelector(".about-tab-controls");
const aboutTabOrbit = aboutTabControls?.querySelector(".about-tab-orbit");
const aboutTabs = Array.from(aboutTabList?.querySelectorAll('[role="tab"]') ?? []);
const aboutTabPanels = Array.from(new Set(aboutTabs
    .map((tab) => document.getElementById(tab.getAttribute("aria-controls")))
    .filter(Boolean)));
const mobileAbout = window.matchMedia("(max-width: 620px)");
const compactAbout = window.matchMedia("(orientation: portrait)");
const revealTargets = document.querySelectorAll(
    ".hero:not(.page-intro) h1, .services-section .section-heading, .about-section .section-heading:not(.about-orbit-heading), .about-section .about-tabs, .team-section .section-heading > .eyebrow, .team-section .section-heading > h2, .team-section .section-heading > .services-tagline, .team-card-grid > li, .contact-section .section-heading > .eyebrow, .contact-section .section-heading > h2, .contact-section .section-heading > .services-tagline, .about-card:not(.about-tab-panel), .seccion-cta > *, .contact-section form, .contact-section .contact-envelope"
);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const vortexSection = document.querySelector(".seccion-vortex");
const vortexBackground = vortexSection?.querySelector(".fondo-seccion-vortex");
const pageIntro = document.querySelector(".page-intro");
const teamCards = document.querySelectorAll(".team-card");
const contactEnvelope = document.querySelector(".contact-envelope");
const contactEnvelopeCard = contactEnvelope?.querySelector(".contact-envelope-card");
const contactForm = document.querySelector(".contact-section form");
const navigationSections = Array.from(document.querySelectorAll("main > section[id]"));
const navigationLinks = Array.from(primaryNavigation?.querySelectorAll('a[href*="#"]') ?? []);
let aboutTabSequence = 0;
let aboutOrbitRotation = 0;
let contactEnvelopeFlipTimeout = null;
let isSubmittingContactForm = false;
let contactEnvelopeAutoPlayed = false;
const setContactEnvelopeFlipped = (isFlipped) => {
    if (!contactEnvelope) {
        return;
    }

    contactEnvelope.classList.toggle("is-flipped", isFlipped);
    contactEnvelope.setAttribute("aria-pressed", String(isFlipped));
    contactEnvelope.setAttribute(
        "aria-label",
        isFlipped ? "Mostrar el frente de la tarjeta" : "Mostrar el reverso de la tarjeta"
    );
};

if (vortexSection && vortexBackground) {
    const movementRange = reduceMotion ? 6 : 10;
    const resetVortexBackground = () => {
        vortexBackground.style.setProperty("--fondo-vortex-x", "0px");
        vortexBackground.style.setProperty("--fondo-vortex-y", "0px");
    };

    vortexSection.addEventListener("mousemove", (event) => {
        const bounds = vortexSection.getBoundingClientRect();
        if (!bounds.width || !bounds.height) {
            return;
        }

        const offsetX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
        const offsetY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
        vortexBackground.style.setProperty("--fondo-vortex-x", `${offsetX * movementRange}px`);
        vortexBackground.style.setProperty("--fondo-vortex-y", `${offsetY * movementRange}px`);
    }, { passive: true });

    vortexSection.addEventListener("mouseleave", resetVortexBackground);
}

document.querySelectorAll("[data-vortex-gallery]").forEach((gallery) => {
    const slides = Array.from(gallery.querySelectorAll("img"));
    const panel = gallery.closest(".galeria-vortex");
    const previousButton = panel?.querySelector("[data-gallery-prev]");
    const nextButton = panel?.querySelector("[data-gallery-next]");
    const slideButtons = Array.from(panel?.querySelectorAll("[data-gallery-slide]") ?? []);

    if (slides.length < 2 || !panel || !previousButton || !nextButton || slideButtons.length !== slides.length) {
        return;
    }

    let activeIndex = 0;
    const showSlide = (nextIndex) => {
        activeIndex = (nextIndex + slides.length) % slides.length;
        slides.forEach((slide, index) => {
            const isActive = index === activeIndex;
            slide.classList.toggle("is-active", isActive);
            slide.setAttribute("aria-hidden", String(!isActive));
        });
        slideButtons.forEach((button, index) => {
            button.setAttribute("aria-pressed", String(index === activeIndex));
        });
    };

    previousButton.addEventListener("click", () => showSlide(activeIndex - 1));
    nextButton.addEventListener("click", () => showSlide(activeIndex + 1));
    slideButtons.forEach((button, index) => {
        button.addEventListener("click", () => showSlide(index));
    });
    showSlide(activeIndex);

    if (!reduceMotion) {
        window.setInterval(() => {
            if (!document.hidden && !panel.matches(":hover, :focus-within")) {
                showSlide(activeIndex + 1);
            }
        }, 5000);
    }
});

const videoFeature = document.querySelector("[data-video-feature]");
const videoDialog = document.querySelector("[data-video-dialog]");
const stopVideoPlayback = () => {
    if (!videoDialog) {
        return;
    }

    const player = videoDialog.querySelector("[data-video-player]");
    if (!player) {
        return;
    }

    player.pause();
    player.removeAttribute("src");
    player.removeAttribute("poster");
    player.load();
};

if (videoFeature && videoDialog) {
    const videoCards = Array.from(document.querySelectorAll(".video-gallery-card"));
    const featureImage = videoFeature.querySelector("[data-feature-image]");
    const featureTitle = videoFeature.querySelector("[data-feature-title]");
    const featureDescription = videoFeature.querySelector("[data-feature-description]");
    const featurePlay = videoFeature.querySelector("[data-feature-play]");
    const previousButton = videoFeature.querySelector("[data-feature-previous]");
    const nextButton = videoFeature.querySelector("[data-feature-next]");
    const slideButtons = Array.from(videoFeature.querySelectorAll("[data-feature-slide]"));
    const videoPlayer = videoDialog.querySelector("[data-video-player]");
    const videoPlayerTitle = videoDialog.querySelector("[data-video-player-title]");
    const videoCloseButton = videoDialog.querySelector("[data-video-close]");

    if (videoCards.length && slideButtons.length === videoCards.length) {
        let activeVideoIndex = 0;

        const openGalleryVideo = (card) => {
            const title = card.querySelector("h2").textContent.trim();
            const poster = card.querySelector("img").src;

            videoPlayerTitle.textContent = title;
            videoPlayer.poster = poster;
            videoPlayer.src = card.dataset.videoSrc;
            videoPlayer.load();
            videoDialog.showModal();
        };

        const showFeaturedVideo = (nextIndex) => {
            activeVideoIndex = (nextIndex + videoCards.length) % videoCards.length;
            const card = videoCards[activeVideoIndex];
            const poster = card.querySelector("img").src;
            const title = card.querySelector("h2").textContent.trim();
            const description = card.querySelector(".video-gallery-card-content p").textContent.trim();

            featureImage.src = poster;
            featureTitle.textContent = title;
            featureDescription.textContent = description;
            slideButtons.forEach((button, index) => {
                button.setAttribute("aria-pressed", String(index === activeVideoIndex));
            });
        };

        videoCards.forEach((card) => {
            card.querySelector("[data-video-open]").addEventListener("click", () => openGalleryVideo(card));
        });
        featurePlay.addEventListener("click", () => openGalleryVideo(videoCards[activeVideoIndex]));
        videoCloseButton.addEventListener("click", () => {
            stopVideoPlayback();
            videoDialog.close();
        });
        videoDialog.addEventListener("click", (event) => {
            if (event.target === videoDialog) {
                stopVideoPlayback();
                videoDialog.close();
            }
        });
        videoDialog.addEventListener("cancel", stopVideoPlayback);
        videoDialog.addEventListener("close", stopVideoPlayback);

        previousButton.addEventListener("click", () => showFeaturedVideo(activeVideoIndex - 1));
        nextButton.addEventListener("click", () => showFeaturedVideo(activeVideoIndex + 1));
        slideButtons.forEach((button, index) => {
            button.addEventListener("click", () => showFeaturedVideo(index));
        });
        showFeaturedVideo(activeVideoIndex);

        if (!reduceMotion) {
            window.setInterval(() => {
                if (!document.hidden && !videoDialog.open && !videoFeature.matches(":hover, :focus-within")) {
                    showFeaturedVideo(activeVideoIndex + 1);
                }
            }, 5000);
        }
    }
}

if (pageIntro) {
    const introTagline = pageIntro.querySelector(".page-intro-tagline");
    const completeIntro = () => {
        pageIntro.classList.add("is-complete");
        document.body.classList.add("page-intro-complete");
    };

    if (reduceMotion || !introTagline) {
        completeIntro();
    } else {
        const introIsRunning = introTagline.getAnimations().some((animation) =>
            animation.animationName === "page-intro-tagline" && animation.playState === "running"
        );
        if (introIsRunning) {
            introTagline.addEventListener("animationend", completeIntro, { once: true });
        } else {
            completeIntro();
        }
    }
}

const teamMetricFinalValues = [
    [92, 84, 97, 78],
    [76, 93, 82, 99],
    [88, 71, 95, 80],
    [98, 86, 74, 91],
    [83, 96, 79, 89],
    [72, 80, 83, 78],
    [94, 77, 87, 73]
];
const teamMetricCardList = Array.from(teamCards);
const teamMetricAnimationDuration = 1500;
const teamMetricAnimations = new WeakMap();

function setTeamMetricValue(metric, percentage) {
    const track = metric.querySelector(".team-metric-track");
    const fill = metric.querySelector(".team-metric-fill");
    const value = metric.querySelector(".team-metric-value");
    const label = metric.querySelector(".team-metric-label")?.textContent.trim();

    if (track && fill && value) {
        fill.style.width = `${percentage}%`;
        track.setAttribute("aria-valuenow", String(percentage));
        if (label) {
            track.setAttribute("aria-label", label);
        }
        value.textContent = `${percentage}%`;
    }
}

function getTeamMetricBars(card) {
    return Array.from(card.querySelectorAll(".team-metric"));
}

function resetTeamMetricAnimation(card) {
    const animation = teamMetricAnimations.get(card);
    if (animation) {
        window.cancelAnimationFrame(animation.frame);
        teamMetricAnimations.delete(card);
    }

    getTeamMetricBars(card).forEach((metric) => setTeamMetricValue(metric, 0));
}

function finishTeamMetricAnimation(card) {
    const finalValues = teamMetricFinalValues[teamMetricCardList.indexOf(card)];
    getTeamMetricBars(card).forEach((metric, index) => {
        setTeamMetricValue(metric, finalValues[index]);
    });
    teamMetricAnimations.delete(card);
}

function animateTeamMetrics(card, timestamp, animation) {
    if (document.hidden || !(card.matches(":hover") || card.classList.contains("is-flipped"))) {
        resetTeamMetricAnimation(card);
        return;
    }

    if (animation.startTime === null) {
        animation.startTime = timestamp;
    }

    const elapsed = timestamp - animation.startTime;
    const progress = Math.min(elapsed / teamMetricAnimationDuration, 1);
    const finalValues = teamMetricFinalValues[teamMetricCardList.indexOf(card)];
    getTeamMetricBars(card).forEach((metric, index) => {
        const finalValue = finalValues[index];
        const easedProgress = 1 - (1 - progress) ** 3;
        const percentage = Math.round(finalValue * easedProgress);
        setTeamMetricValue(metric, percentage);
    });

    if (progress === 1) {
        finishTeamMetricAnimation(card);
        return;
    }

    animation.frame = window.requestAnimationFrame((nextTimestamp) => {
        animateTeamMetrics(card, nextTimestamp, animation);
    });
}

function startTeamMetricAnimation(card) {
    if (!(card.matches(":hover") || card.classList.contains("is-flipped"))) {
        return;
    }
    if (reduceMotion) {
        finishTeamMetricAnimation(card);
        return;
    }
    if (teamMetricAnimations.has(card)) {
        return;
    }

    const animation = { frame: 0, startTime: null };
    teamMetricAnimations.set(card, animation);
    animation.frame = window.requestAnimationFrame((timestamp) => {
        animateTeamMetrics(card, timestamp, animation);
    });
}

teamCards.forEach((card) => {
    const toggleCard = () => {
        card.classList.toggle("is-flipped");
        if (card.matches(":hover") || card.classList.contains("is-flipped")) {
            startTeamMetricAnimation(card);
        } else {
            resetTeamMetricAnimation(card);
        }
    };

    card.addEventListener("pointerenter", () => startTeamMetricAnimation(card));
    card.addEventListener("pointerleave", () => {
        if (!card.classList.contains("is-flipped")) {
            resetTeamMetricAnimation(card);
        }
    });
    card.addEventListener("click", (event) => {
        if (event.target instanceof Element && event.target.closest("a, button")) {
            return;
        }
        toggleCard();
    });
    card.addEventListener("keydown", (event) => {
        if (event.target instanceof Element && event.target.closest("a, button")) {
            return;
        }
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            toggleCard();
        }
    });
});

document.addEventListener("visibilitychange", () => {
    teamCards.forEach((card) => {
        if (document.hidden) {
            resetTeamMetricAnimation(card);
        } else if (card.matches(":hover") || card.classList.contains("is-flipped")) {
            startTeamMetricAnimation(card);
        }
    });
});

if (reduceMotion) {
    teamCards.forEach(finishTeamMetricAnimation);
}

function setMobileMenuOpen(isOpen) {
    header.classList.toggle("menu-open", isOpen);
    mobileMenuToggle.setAttribute("aria-expanded", String(isOpen));
    mobileMenuToggle.setAttribute("aria-label", isOpen ? "Cerrar menú" : "Abrir menú");
}

function setProjectNavOpen(isOpen) {
    if (!projectNavToggle || !projectNavMenu) {
        return;
    }

    projectNavToggle.setAttribute("aria-expanded", String(isOpen));
    projectNavMenu.hidden = !isOpen;
}

function scrollToNavigationSection(section, behavior) {
    section.scrollIntoView({ behavior, block: mobileAbout.matches ? "start" : "center" });
}

if (hero && aboutSection) {
    let snappedWheelDirection = 0;
    let wheelGestureTimer;

    window.addEventListener("wheel", (event) => {
        if (event.defaultPrevented || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
            return;
        }

        const direction = Math.sign(event.deltaY);
        if (direction === snappedWheelDirection) {
            event.preventDefault();
            window.clearTimeout(wheelGestureTimer);
            wheelGestureTimer = window.setTimeout(() => { snappedWheelDirection = 0; }, 180);
            return;
        }

        const heroBounds = hero.getBoundingClientRect();
        const aboutBounds = aboutSection.getBoundingClientRect();
        const target = direction > 0 && heroBounds.bottom > 2 && aboutBounds.top > 2
            ? aboutSection
            : direction < 0 && heroBounds.top < -2 && aboutBounds.top >= -24
                ? hero
                : null;

        if (!target) {
            return;
        }

        event.preventDefault();
        snappedWheelDirection = direction;
        window.clearTimeout(wheelGestureTimer);
        wheelGestureTimer = window.setTimeout(() => { snappedWheelDirection = 0; }, 180);
        target.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth", block: "start" });
    }, { passive: false });
}

function updateActiveNavigation() {
    if (!navigationLinks.length || !navigationSections.length) {
        return;
    }

    const activeLine = window.innerHeight * 0.5;
    const activeSection = navigationSections.find((section) => {
        const bounds = section.getBoundingClientRect();
        return bounds.top <= activeLine && bounds.bottom > activeLine;
    }) ?? navigationSections[navigationSections.length - 1];
    const activeAnchor = `#${activeSection.id}`;

    navigationLinks.forEach((link) => {
        const isActive = link.hash === activeAnchor;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }
    });
}

function updateAboutPanelFrame(selectedTab = aboutTabs.find((tab) => tab.classList.contains("is-active"))) {
    const panels = aboutSection?.querySelector(".about-tab-panels");
    const icon = selectedTab?.querySelector("img");
    if (!panels || !icon || mobileAbout.matches) {
        return;
    }

    const panelBounds = panels.getBoundingClientRect();
    const iconBounds = icon.getBoundingClientRect();
    panels.style.setProperty("--panel-frame-left", `${Math.max(0, panelBounds.left - iconBounds.right)}px`);
    panels.style.setProperty("--panel-frame-right", `${Math.max(0, document.documentElement.clientWidth - panelBounds.right)}px`);
}

function selectAboutTab(selectedTab, moveFocus = false, animate = true) {
    const selectedSlot = Number(selectedTab.dataset.slot);
    const targetOrbitRotation = Number.isFinite(selectedSlot) ? -selectedSlot * 60 : Number.NaN;
    const rotatesOrbit = Number.isFinite(targetOrbitRotation) && !compactAbout.matches;

    if (animate && selectedTab.classList.contains("is-active")) {
        if (moveFocus) {
            selectedTab.focus();
        }
        return;
    }

    const sequence = ++aboutTabSequence;
    const selectedPanel = document.getElementById(selectedTab.getAttribute("aria-controls"));
    const selectedTabContent = selectedTab.querySelector(".about-tab-content");
    const selectedImage = selectedTab.querySelector("img")?.getAttribute("src");
    let orbitMoves = false;
    if (rotatesOrbit) {
        const rotationDifference = targetOrbitRotation - aboutOrbitRotation;
        const rotationDelta = ((rotationDifference + 180) % 360 + 360) % 360 - 180;
        orbitMoves = rotationDelta !== 0;
        aboutOrbitRotation += rotationDelta;
    }

    aboutTabs.forEach((tab) => {
        const isSelected = tab === selectedTab;
        tab.classList.toggle("is-active", isSelected);
        tab.setAttribute("aria-selected", String(isSelected));
        tab.tabIndex = isSelected ? 0 : -1;
    });

    aboutTabPanels.forEach((panel) => {
        const isSelected = panel === selectedPanel;
        panel.setAttribute("aria-hidden", String(!isSelected));
        panel.tabIndex = isSelected ? 0 : -1;
        panel.hidden = false;
        panel.classList.remove("is-visible");
    });

    aboutSection?.classList.add("has-selected-tab");
    aboutSection?.classList.remove("has-visible-panel");
    if (selectedImage) {
        aboutSection?.style.setProperty("--about-selected-art", `url("${selectedImage}")`);
        const tabPanels = aboutSection?.querySelector(".about-tab-panels");
        if (tabPanels) {
            tabPanels.style.setProperty("--panel-icon", `url("${selectedImage}")`);
        }
    }
    if (aboutTabControls) {
        aboutTabControls.classList.remove("is-enlarged");
    }
    if (aboutTabOrbit && rotatesOrbit) {
        aboutTabOrbit.style.setProperty("--orbit-rotation", `${aboutOrbitRotation}deg`);
    }

    const setPanelBorderOrigin = () => {
        if (!selectedTab || !aboutTabPanels.length) {
            return;
        }
        const source = selectedTab.getBoundingClientRect();
        const panel = aboutTabPanels[0].parentElement.getBoundingClientRect();
        aboutTabPanels[0].parentElement.style.setProperty("--panel-origin-x", `${source.left + source.width / 2 - panel.left}px`);
        aboutTabPanels[0].parentElement.style.setProperty("--panel-origin-y", `${source.top + source.height / 2 - panel.top}px`);
        updateAboutPanelFrame(selectedTab);
    };

    const revealSelectedPanel = () => {
        if (sequence !== aboutTabSequence) {
            return;
        }
        setPanelBorderOrigin();
        aboutTabControls?.classList.add("is-enlarged");

        if (!animate || reduceMotion || compactAbout.matches || !aboutTabControls) {
            selectedPanel.classList.add("is-visible");
            aboutSection?.classList.add("has-visible-panel");
            return;
        }

        let enlargementComplete = false;
        const completeEnlargement = () => {
            if (enlargementComplete) {
                return;
            }
            enlargementComplete = true;
            selectedTabContent?.removeEventListener("transitionend", revealAfterEnlarging);
            updateAboutPanelFrame(selectedTab);
            selectedPanel.classList.add("is-visible");
            aboutSection?.classList.add("has-visible-panel");
        };
        const revealAfterEnlarging = (event) => {
            if (event.target !== selectedTabContent || event.propertyName !== "transform") {
                return;
            }
            window.clearTimeout(enlargementFallback);
            if (sequence === aboutTabSequence) {
                completeEnlargement();
            }
        };
        selectedTabContent?.addEventListener("transitionend", revealAfterEnlarging);
        const enlargementFallback = window.setTimeout(() => {
            selectedTabContent?.removeEventListener("transitionend", revealAfterEnlarging);
            if (sequence === aboutTabSequence) {
                completeEnlargement();
            }
        }, 500);
    };

    if (!animate || reduceMotion || !aboutTabControls || !orbitMoves) {
        revealSelectedPanel();
    } else {
        let movementComplete = false;
        const completeMovement = () => {
            if (movementComplete) {
                return;
            }
            movementComplete = true;
            aboutTabOrbit?.removeEventListener("transitionend", revealAfterMoving);
            if (sequence === aboutTabSequence) {
                revealSelectedPanel();
            }
        };
        const revealAfterMoving = (event) => {
            if (event.target !== aboutTabOrbit || event.propertyName !== "transform") {
                return;
            }
            window.clearTimeout(movementFallback);
            completeMovement();
        };
        aboutTabOrbit?.addEventListener("transitionend", revealAfterMoving);
        const movementFallback = window.setTimeout(completeMovement, 700);
        if (!aboutTabOrbit) {
            completeMovement();
        }
    }

    if (moveFocus) {
        selectedTab.focus();
    }
}

if (aboutTabList && aboutTabs.length && aboutTabPanels.length) {
    const initiallySelectedTab = aboutTabs.find((tab) => tab.getAttribute("aria-selected") === "true") ?? aboutTabs[0];
    selectAboutTab(initiallySelectedTab, false, false);

    aboutTabs.forEach((tab) => {
        tab.addEventListener("click", () => selectAboutTab(tab));
        tab.addEventListener("keydown", (event) => {
            const availableTabs = aboutTabs.filter((candidate) => candidate.getClientRects().length > 0);
            const currentIndex = availableTabs.indexOf(tab);
            if (currentIndex < 0) {
                return;
            }
            let nextIndex = currentIndex;

            if (event.key === "ArrowRight") {
                nextIndex = (currentIndex + 1) % availableTabs.length;
            } else if (event.key === "ArrowLeft") {
                nextIndex = (currentIndex - 1 + availableTabs.length) % availableTabs.length;
            } else if (event.key === "Home") {
                nextIndex = 0;
            } else if (event.key === "End") {
                nextIndex = availableTabs.length - 1;
            } else {
                return;
            }

            event.preventDefault();
            selectAboutTab(availableTabs[nextIndex], true);
        });
    });
}

mobileMenuToggle?.addEventListener("click", () => {
    setMobileMenuOpen(mobileMenuToggle.getAttribute("aria-expanded") !== "true");
});

projectNavToggle?.addEventListener("click", () => {
    setProjectNavOpen(projectNavToggle.getAttribute("aria-expanded") !== "true");
});

projectNavMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
        setProjectNavOpen(false);
        setMobileMenuOpen(false);
    });
});

navigationLinks.forEach((link) => {
    link.addEventListener("click", (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
            return;
        }

        const section = document.getElementById(link.hash.slice(1));
        if (!section || !navigationSections.includes(section)) {
            return;
        }

        event.preventDefault();
        if (window.location.hash !== link.hash) {
            window.history.pushState(null, "", link.hash);
        }
        scrollToNavigationSection(section, reduceMotion ? "auto" : "smooth");
        setMobileMenuOpen(false);
    });
});

window.addEventListener("popstate", () => {
    const section = document.getElementById(window.location.hash.slice(1));
    if (section && navigationSections.includes(section)) {
        scrollToNavigationSection(section, "auto");
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") {
        return;
    }

    if (videoDialog?.open) {
        stopVideoPlayback();
        videoDialog.close();
        return;
    }

    if (projectNavToggle?.getAttribute("aria-expanded") === "true") {
        setProjectNavOpen(false);
        projectNavToggle.focus();
        return;
    }

    if (header.classList.contains("menu-open")) {
        setMobileMenuOpen(false);
        mobileMenuToggle.focus();
    }
});

document.addEventListener("click", (event) => {
    if (
        projectNavToggle?.getAttribute("aria-expanded") === "true"
        && projectNavItem
        && !projectNavItem.contains(event.target)
    ) {
        setProjectNavOpen(false);
    }

    if (header.classList.contains("menu-open") && !header.contains(event.target)) {
        setMobileMenuOpen(false);
    }
});

window.matchMedia("(min-width: 621px)").addEventListener("change", (event) => {
    if (event.matches) {
        setMobileMenuOpen(false);
    }
});

if (contactEnvelopeCard && contactEnvelope) {
    contactEnvelopeCard.addEventListener("animationend", (event) => {
        if (event.target !== contactEnvelopeCard || event.animationName !== "envelope-arrive") {
            return;
        }

        const wasEntering = contactEnvelope.classList.contains("is-entering");
        contactEnvelope.classList.remove("is-entering");

        if (wasEntering && !contactEnvelopeAutoPlayed) {
            contactEnvelopeAutoPlayed = true;
            void contactEnvelopeCard.offsetWidth;
            window.requestAnimationFrame(() => window.requestAnimationFrame(startContactEnvelopeSeal));
        }

        if (contactEnvelope.classList.contains("is-returning")) {
            contactEnvelope.classList.remove("is-returning");
            contactEnvelope.disabled = false;
            isSubmittingContactForm = false;
        }
    });

    contactEnvelope.addEventListener("animationend", (event) => {
        if (
            event.target === contactEnvelope.querySelector(".contact-envelope-seal")
            && event.animationName === "envelope-seal-appear"
        ) {
            window.clearTimeout(contactEnvelopeFlipTimeout);
            contactEnvelopeFlipTimeout = window.setTimeout(() => {
                setContactEnvelopeFlipped(false);
            }, 1000);
        }
    });

    contactEnvelopeCard.addEventListener("transitionend", (event) => {
        if (
            event.target === contactEnvelopeCard
            && event.propertyName === "transform"
            && contactEnvelope.classList.contains("is-sealing")
            && !contactEnvelope.classList.contains("is-flipped")
        ) {
            contactEnvelope.classList.remove("is-sealing");
            contactEnvelope.disabled = false;
        }
    });

    function startContactEnvelopeSeal() {
        if (
            contactEnvelope.disabled
            || contactEnvelope.classList.contains("is-entering")
            || contactEnvelope.classList.contains("is-returning")
            || contactEnvelope.classList.contains("is-sealing")
            || contactEnvelope.classList.contains("is-confirming")
            || contactEnvelope.classList.contains("is-sending")
        ) {
            return;
        }

        setContactEnvelopeFlipped(true);
        contactEnvelope.classList.add("is-sealing");
        contactEnvelope.disabled = true;

        if (reduceMotion) {
            contactEnvelopeFlipTimeout = window.setTimeout(() => {
                setContactEnvelopeFlipped(false);
                contactEnvelope.classList.remove("is-sealing");
                contactEnvelope.disabled = false;
            }, 1000);
        }
    }

    contactEnvelope.addEventListener("click", startContactEnvelopeSeal);
}

if (contactForm && contactEnvelope) {
    const restoreContactEnvelope = () => {
        contactEnvelope.classList.remove("is-confirming");
        contactEnvelope.classList.remove("is-sealing");
        setContactEnvelopeFlipped(false);

        if (reduceMotion) {
            contactEnvelope.disabled = false;
            isSubmittingContactForm = false;
        } else {
            contactEnvelope.disabled = true;
            contactEnvelope.classList.add("is-returning");
        }
    };

    const showContactConfirmation = () => {
        window.clearTimeout(contactEnvelopeFlipTimeout);
        contactEnvelope.classList.remove("is-sending");
        contactEnvelope.classList.remove("is-sealing");
        setContactEnvelopeFlipped(false);
        contactEnvelope.classList.add("is-confirming");

        if (reduceMotion) {
            window.setTimeout(restoreContactEnvelope, 2400);
        }
    };

    contactEnvelope.addEventListener("animationend", (event) => {
        if (event.target === contactEnvelope && event.animationName === "envelope-send-right") {
            showContactConfirmation();
        } else if (
            event.target === contactEnvelope.querySelector(".contact-envelope-success")
            && event.animationName === "envelope-success-message"
        ) {
            restoreContactEnvelope();
        }
    });

    contactForm.addEventListener("submit", (event) => {
        if (isSubmittingContactForm) {
            event.preventDefault();
            return;
        }

        event.preventDefault();
        window.clearTimeout(contactEnvelopeFlipTimeout);
        contactEnvelope.classList.remove("is-sealing");
        isSubmittingContactForm = true;
        contactEnvelope.disabled = true;
        contactEnvelope.classList.add("is-sending");

        if (reduceMotion) {
            showContactConfirmation();
        }
    });
}

if ("IntersectionObserver" in window && !reduceMotion) {
    document.documentElement.classList.add("js-motion");

    revealTargets.forEach((target, index) => {
        target.dataset.reveal = "";
        const cardIndex = target.matches(".team-card-grid > li")
            ? Array.from(target.parentElement.children).indexOf(target)
            : 0;
        let revealDelay = Math.min(index % 5, 4) * 90;

        if (target.matches(".about-section .section-heading")) {
            revealDelay = 0;
        } else if (target.matches(".about-section .about-tabs")) {
            revealDelay = 350;
        } else if (target.matches(".team-section .section-heading > .eyebrow, .team-section .section-heading > h2, .contact-section .section-heading > .eyebrow, .contact-section .section-heading > h2")) {
            revealDelay = 0;
        } else if (target.matches(".team-section .section-heading > .services-tagline, .contact-section .section-heading > .services-tagline")) {
            revealDelay = 420;
        } else if (target.matches(".team-card-grid > li")) {
            revealDelay = Math.min(cardIndex, 5) * 85;
        } else if (target.matches(".team-section .about-card")) {
            revealDelay = 500 + cardIndex * 100;
        } else if (target.matches(".about-section .about-card")) {
            revealDelay = 500 + cardIndex * 100;
        } else if (target.matches(".contact-section form")) {
            revealDelay = 550;
        } else if (target.matches(".contact-section .contact-envelope")) {
            revealDelay = 550;
        }

        target.style.setProperty("--reveal-delay", `${revealDelay}ms`);
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                if (entry.target.matches(".contact-section .contact-envelope")) {
                    entry.target.classList.add("is-entering");
                }
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealTargets.forEach((target) => revealObserver.observe(target));
}

let scrollFrame = 0;

function updateScrollEffects() {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    const currentScrollY = window.scrollY;

    progressBar.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
    header.classList.toggle("is-scrolled", currentScrollY > 24);
    updateActiveNavigation();
    header.classList.remove("is-hidden");

    cloudFields.forEach((field) => {
        const sectionBounds = field.parentElement.getBoundingClientRect();
        const parallaxSpeed = Number(field.dataset.parallax);
        const scrollWithinSection = Math.min(Math.max(-sectionBounds.top, 0), sectionBounds.height);
        field.style.setProperty("--cloud-parallax", `${scrollWithinSection * parallaxSpeed}px`);
    });

    if (hero) {
        const heroProgress = Math.min(window.scrollY / (window.innerHeight * 0.75), 1);
        hero.style.setProperty("--hero-shift", `${Math.min(window.scrollY * 0.16, 100)}px`);
        hero.style.setProperty("--hero-opacity", `${1 - heroProgress}`);
    }

    scrollFrame = 0;
}

function updateFooterVisibility() {
    const footerBounds = footer?.getBoundingClientRect();
    const footerIsVisible = footerBounds
        && footerBounds.top < window.innerHeight
        && footerBounds.bottom > 0;

    header.classList.toggle("footer-visible", Boolean(footerIsVisible));
}

window.addEventListener("scroll", () => {
    updateFooterVisibility();

    if (!scrollFrame) {
        scrollFrame = window.requestAnimationFrame(updateScrollEffects);
    }
}, { passive: true });

updateScrollEffects();
updateFooterVisibility();
window.addEventListener("resize", updateScrollEffects);
window.addEventListener("resize", updateFooterVisibility);
window.addEventListener("resize", () => updateAboutPanelFrame());
