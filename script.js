
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = (selector, parent = document) =>
    parent.querySelector(selector);

  const $$ = (selector, parent = document) =>
    [...parent.querySelectorAll(selector)];

  // TOAST
  let toastTimer;

  function showToast(message) {
    const toast = $("#toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2500);
  }

  // LOADER
  window.addEventListener("load", () => {
    setTimeout(() => {
      $("#pageLoader")?.classList.add("hide");
    }, 400);
  });

  setTimeout(() => {
    $("#pageLoader")?.classList.add("hide");
  }, 3000);

  // MOBILE MENU
  const menuToggle = $("#menuToggle");
  const navMenu = $("#navMenu");

  menuToggle?.addEventListener("click", () => {
    const opened = navMenu.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(opened));
  });

  $$(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
      navMenu?.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  // SCROLL EFFECTS
  const navbar = $("#navbar");
  const progress = $("#scrollProgress");
  const backTop = $("#backToTop");

  function updateScroll() {
    const scrollTop = window.scrollY;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;

    const percentage = maxScroll > 0
      ? (scrollTop / maxScroll) * 100
      : 0;

    if (progress) progress.style.width = percentage + "%";
    navbar?.classList.toggle("scrolled", scrollTop > 30);
    backTop?.classList.toggle("show", scrollTop > 400);
  }

  window.addEventListener("scroll", updateScroll);
  updateScroll();

  backTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // REVEAL ANIMATION
  const revealItems = $$(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("visible"));
  }

  // SKILL ANIMATION
  if ("IntersectionObserver" in window) {
    const skillObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        const bar = entry.target;
        bar.style.width = bar.dataset.width || "0%";
        skillObserver.unobserve(bar);
      });
    });

    $$(".skill-progress").forEach(bar => skillObserver.observe(bar));
  } else {
    $$(".skill-progress").forEach(bar => {
      bar.style.width = bar.dataset.width || "0%";
    });
  }

  // ACTIVE NAVIGATION
  const sections = $$("main section[id]");

  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;

        $$(".nav-link").forEach(link => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === "#" + entry.target.id
          );
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });

    sections.forEach(section => navObserver.observe(section));
  }

  // PROJECT SEARCH
  const projectSearch = $("#projectSearch");
  const projectCards = $$(".project-card");
  const projectCount = $("#projectCount");
  const emptySearch = $("#emptySearch");

  function filterProjects() {
    const query = (projectSearch?.value || "").toLowerCase();
    let visible = 0;

    projectCards.forEach(card => {
      const title = (card.dataset.title || "").toLowerCase();
      const category = (card.dataset.category || "").toLowerCase();
      const content = card.textContent.toLowerCase();

      const match =
        title.includes(query) ||
        category.includes(query) ||
        content.includes(query);

      card.hidden = !match;
      if (match) visible++;
    });

    if (projectCount) {
      projectCount.textContent =
        String(visible).padStart(2, "0") + " PROJECTS";
    }

    if (emptySearch) emptySearch.hidden = visible !== 0;
  }

  projectSearch?.addEventListener("input", filterProjects);

  // PROJECT WORKSPACE
  const workspace = $("#projectWorkspace");
  const workspaceTitle = $("#workspaceTitle");
  const workspaceDescription = $("#workspaceDescription");

  const projectInfo = {
    portfolio: {
      title: "Personal Portfolio",
      description: "Website profil pribadi Jeni Vairansyah."
    },
    vyro: {
      title: "VYRO Ultra",
      description: "Pencarian video melalui YouTube."
    },
    ai: {
      title: "AI Chat Assistant",
      description: "Demo chatbot sederhana."
    },
    music: {
      title: "Music Web App",
      description: "Playlist Spotify pribadi."
    },
    admin: {
      title: "Admin Dashboard",
      description: "Dashboard ringkasan aktivitas."
    },
    productivity: {
      title: "Productivity App",
      description: "Aplikasi tugas dan catatan."
    }
  };

  function openProject(id) {
    const info = projectInfo[id];
    if (!info || !workspace) return;

    workspaceTitle.textContent = info.title;
    workspaceDescription.textContent = info.description;

    $$(".tool-pane").forEach(pane => {
      pane.hidden = pane.id !== "tool-" + id;
    });

    workspace.hidden = false;
    workspace.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-project]");
    if (!button) return;

    event.preventDefault();
    openProject(button.dataset.project);
  });

  $("#closeWorkspace")?.addEventListener("click", () => {
    workspace.hidden = true;
  });

  // YOUTUBE SEARCH
  $("#videoSearchForm")?.addEventListener("submit", event => {
    event.preventDefault();

    const input = $("#videoSearchInput");
    const result = $("#videoSearchResult");
    const query = input.value.trim();

    if (!query) {
      showToast("Masukkan kata pencarian terlebih dahulu.");
      return;
    }

    const url =
      "https://www.youtube.com/results?search_query=" +
      encodeURIComponent(query);

    result.innerHTML = "";

    const message = document.createElement("p");
    message.textContent = "Hasil pencarian akan dibuka di YouTube.";

    const link = document.createElement("a");
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "btn btn-gold";
    link.textContent = "Buka Hasil YouTube ↗";

    result.append(message, link);
  });

  // CHATBOT DEMO
  const chatWindow = $("#chatWindow");
  const aiForm = $("#aiForm");
  const aiInput = $("#aiInput");
  const aiStatus = $("#aiStatus");

  function addChat(message, type) {
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble " + type;
    bubble.textContent = message;

    chatWindow.appendChild(bubble);
    chatWindow.scrollTop = chatWindow.scrollHeight;
  }

  function getBotReply(message) {
    const text = message.toLowerCase();

    if (text.includes("halo") || text.includes("hai")) {
      return "Halo! Selamat datang di J.V Assistant.";
    }

    if (text.includes("nama")) {
      return "Nama pemilik portfolio ini adalah Jeni Vairansyah.";
    }

    if (text.includes("sekolah")) {
      return "Jeni belajar di SMKN 4 Kota Tasikmalaya, kelas XI PPLG 2.";
    }

    if (text.includes("skill") || text.includes("kemampuan")) {
      return "Skill yang dipelajari adalah HTML, CSS, JavaScript, dan UI/UX Design.";
    }

    if (text.includes("project") || text.includes("proyek")) {
      return "Ada beberapa proyek seperti Portfolio, VYRO Ultra, AI Assistant, dan Productivity App.";
    }

    if (text.includes("spotify") || text.includes("musik")) {
      return "Playlist favorit tersedia di bagian Music pada website ini.";
    }

    if (text.includes("terima kasih")) {
      return "Sama-sama! Semangat terus belajar dan berkarya.";
    }

    return "Terima kasih sudah mengirim pesan! Saya masih dalam tahap pengembangan. Coba tanyakan tentang profil, sekolah, skill, project, atau musik.";
  }

  aiForm?.addEventListener("submit", event => {
    event.preventDefault();

    const message = aiInput.value.trim();
    if (!message) return;

    addChat(message, "user");
    aiInput.value = "";

    if (aiStatus) {
      aiStatus.textContent = "J.V Assistant sedang menjawab...";
    }

    setTimeout(() => {
      addChat(getBotReply(message), "bot");

      if (aiStatus) {
        aiStatus.textContent = "Demo assistant siap.";
      }
    }, 450);
  });

  // TASK MANAGER
  const taskForm = $("#taskForm");
  const taskInput = $("#taskInput");
  const taskList = $("#taskList");

  const TASK_KEY = "jv_portfolio_tasks";
  const NOTE_KEY = "jv_portfolio_note";

  function getTasks() {
    try {
      return JSON.parse(localStorage.getItem(TASK_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveTasks(tasks) {
    try {
      localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
    } catch {
      showToast("Penyimpanan browser tidak tersedia.");
    }
  }

  function renderTasks() {
    if (!taskList) return;

    taskList.innerHTML = "";

    getTasks().forEach((task, index) => {
      const li = document.createElement("li");
      const text = document.createElement("span");
      const remove = document.createElement("button");

      text.textContent = task;
      remove.type = "button";
      remove.textContent = "Hapus";
      remove.setAttribute("aria-label", "Hapus tugas");

      remove.addEventListener("click", () => {
        const tasks = getTasks();
        tasks.splice(index, 1);
        saveTasks(tasks);
        renderTasks();
        updateDashboard();
        showToast("Tugas berhasil dihapus.");
      });

      li.append(text, remove);
      taskList.appendChild(li);
    });
  }

  taskForm?.addEventListener("submit", event => {
    event.preventDefault();

    const task = taskInput.value.trim();

    if (!task) {
      showToast("Tulis tugas terlebih dahulu.");
      return;
    }

    const tasks = getTasks();
    tasks.push(task);

    saveTasks(tasks);
    taskInput.value = "";
    renderTasks();
    updateDashboard();
    showToast("Tugas berhasil ditambahkan.");
  });

  // QUICK NOTES
  const noteInput = $("#noteInput");
  const saveNote = $("#saveNote");
  const noteStatus = $("#noteStatus");

  try {
    if (noteInput) {
      noteInput.value = localStorage.getItem(NOTE_KEY) || "";
    }
  } catch {
    if (noteStatus) {
      noteStatus.textContent = "Penyimpanan tidak tersedia.";
    }
  }

  saveNote?.addEventListener("click", () => {
    try {
      localStorage.setItem(NOTE_KEY, noteInput.value);

      if (noteStatus) {
        noteStatus.textContent = "Catatan berhasil disimpan.";
      }

      updateDashboard();
      showToast("Catatan tersimpan.");
    } catch {
      if (noteStatus) {
        noteStatus.textContent = "Catatan gagal disimpan.";
      }
    }
  });

  // DASHBOARD
  function updateDashboard() {
    const totalProjects = projectCards.length;
    const totalTasks = getTasks().length;

    let hasNote = false;

    try {
      hasNote = Boolean(localStorage.getItem(NOTE_KEY));
    } catch {}

    if ($("#adminProjectTotal")) {
      $("#adminProjectTotal").textContent = totalProjects;
    }

    if ($("#adminTaskTotal")) {
      $("#adminTaskTotal").textContent = totalTasks;
    }

    if ($("#adminNoteStatus")) {
      $("#adminNoteStatus").textContent = hasNote ? "Saved" : "Empty";
    }
  }

  $("#refreshDashboard")?.addEventListener("click", () => {
    updateDashboard();
    showToast("Dashboard diperbarui.");
  });

  // EMAIL COPY
  $("#copyEmail")?.addEventListener("click", async () => {
    const email = "rambutbuuk@gmail.com";

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const temp = document.createElement("textarea");
        temp.value = email;
        temp.style.position = "fixed";
        temp.style.opacity = "0";
        document.body.appendChild(temp);
        temp.select();

        const copied = document.execCommand("copy");
        temp.remove();

        if (!copied) throw new Error("Copy failed");
      }

      showToast("Alamat email berhasil disalin.");
    } catch {
      showToast("Silakan salin email: " + email);
    }
  });

  // INITIALIZE
  renderTasks();
  updateDashboard();
  filterProjects();

});
