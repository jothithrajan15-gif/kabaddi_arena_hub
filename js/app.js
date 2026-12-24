(() => {
  const body = document.body;
  const toast = document.getElementById("toast");
  let toastTimer;
  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2100);
  }

  const teams = {
    tamil: {
      eyebrow: "TEAM FOCUS · TAMIL THALAIVAS",
      title: "RAID BOLD.<br><em>DEFEND</em> HARD.",
      description: "The mat is our battleground. Celebrate fearless raids, rock-solid chains and the moments that bring the crowd to its feet.",
      crest: "TT",
      caption: "THE THALAIVAS",
      motto: "COURAGE IN EVERY RAID."
    },
    jaipur: {
      eyebrow: "TEAM FOCUS · JAIPUR PINK PANTHERS",
      title: "PLAY PINK.<br><em>FIGHT</em> HARD.",
      description: "Every raid is a statement. Every tackle is a promise. Step into the arena and celebrate the fearless spirit of kabaddi.",
      crest: "JP",
      caption: "PINK PANTHERS",
      motto: "HEART. HUNGER. HUSTLE."
    }
  };
  document.querySelectorAll("[data-team-button]").forEach(button => button.addEventListener("click", () => {
    const key = button.dataset.teamButton;
    const team = teams[key];
    body.dataset.team = key;
    document.querySelectorAll("[data-team-button]").forEach(item => item.classList.toggle("active", item === button));
    document.getElementById("eyebrowText").textContent = team.eyebrow;
    document.getElementById("heroTitle").innerHTML = team.title;
    document.getElementById("heroDescription").textContent = team.description;
    document.getElementById("heroCrest").childNodes[0].textContent = team.crest;
    document.getElementById("crestCaption").textContent = team.caption;
    document.getElementById("motto").textContent = team.motto;
    notify(key === "tamil" ? "Tamil Thalaivas focus selected" : "Jaipur Pink Panthers focus selected");
  }));

  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("navigation");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));

  const court = document.getElementById("kabaddiCourt");
  const tokens = Array.from(court.querySelectorAll(".player-token"));
  const formations = {
    "3-2-1": [[27,27],[27,43],[27,59],[40,31],[40,53],[15,43],[75,43]],
    "2-2-2": [[24,29],[24,57],[36,29],[36,57],[15,43],[43,43],[75,43]],
    "1-3-2": [[15,43],[28,25],[28,43],[28,61],[41,32],[41,54],[75,43]]
  };
  let selectedShape = "3-2-1";
  function place(token, x, y) {
    x = Math.max(7, Math.min(93, x));
    y = Math.max(14, Math.min(86, y));
    token.style.left = x + "%";
    token.style.top = y + "%";
    token.dataset.x = x;
    token.dataset.y = y;
  }
  function applyShape(shape, announce) {
    selectedShape = shape;
    formations[shape].forEach((pos, index) => place(tokens[index], pos[0], pos[1]));
    document.querySelectorAll("[data-shape]").forEach(button => button.classList.toggle("active", button.dataset.shape === shape));
    if (announce) notify(shape + " defensive shape applied");
  }
  document.querySelectorAll("[data-shape]").forEach(button => button.addEventListener("click", () => applyShape(button.dataset.shape, true)));
  document.getElementById("resetCourt").addEventListener("click", () => applyShape(selectedShape, true));
  let pointer = null;
  tokens.forEach(token => {
    token.addEventListener("pointerdown", event => {
      if (event.button !== undefined && event.button !== 0) return;
      pointer = {token: token, id: event.pointerId};
      token.classList.add("dragging");
      token.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    token.addEventListener("pointermove", event => {
      if (!pointer || pointer.token !== token || pointer.id !== event.pointerId) return;
      const rect = court.getBoundingClientRect();
      place(token, ((event.clientX - rect.left) / rect.width) * 100, ((event.clientY - rect.top) / rect.height) * 100);
    });
    const stop = () => {
      if (!pointer || pointer.token !== token) return;
      token.classList.remove("dragging");
      pointer = null;
    };
    token.addEventListener("pointerup", stop);
    token.addEventListener("pointercancel", stop);
    token.addEventListener("lostpointercapture", stop);
    token.addEventListener("keydown", event => {
      const step = event.shiftKey ? 5 : 1.5;
      const moves = {ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]};
      if (!moves[event.key]) return;
      event.preventDefault();
      place(token, Number(token.dataset.x || 50) + moves[event.key][0], Number(token.dataset.y || 50) + moves[event.key][1]);
    });
  });
  applyShape("3-2-1", false);

  const cards = Array.from(document.querySelectorAll(".player-card"));
  document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    document.querySelectorAll("[data-filter]").forEach(item => item.classList.toggle("active", item === button));
    cards.forEach(card => { card.hidden = filter !== "all" && card.dataset.role !== filter; });
  }));

  const sections = Array.from(document.querySelectorAll("main > .section[data-reorderable]"));
  let dragged = null;
  sections.forEach((section, index) => {
    const handle = document.createElement("button");
    handle.className = "section-grab";
    handle.type = "button";
    handle.draggable = true;
    handle.textContent = "⠿  DRAG TO REORDER SECTION";
    handle.setAttribute("aria-label", "Drag section " + (index + 1) + " to reorder");
    section.insertBefore(handle, section.firstChild);
    handle.addEventListener("dragstart", event => {
      dragged = section;
      section.classList.add("section-dragging");
      event.dataTransfer.effectAllowed = "move";
    });
    handle.addEventListener("dragend", () => {
      section.classList.remove("section-dragging");
      sections.forEach(item => item.classList.remove("section-drop-target"));
      dragged = null;
    });
    section.addEventListener("dragover", event => {
      if (!dragged || dragged === section) return;
      event.preventDefault();
      section.classList.add("section-drop-target");
    });
    section.addEventListener("dragleave", () => section.classList.remove("section-drop-target"));
    section.addEventListener("drop", event => {
      event.preventDefault();
      section.classList.remove("section-drop-target");
      if (!dragged || dragged === section) return;
      const after = event.clientY > section.getBoundingClientRect().top + section.getBoundingClientRect().height / 2;
      section.parentNode.insertBefore(dragged, after ? section.nextSibling : section);
      notify("Section order updated");
    });
  });
  document.getElementById("year").textContent = new Date().getFullYear();
})();