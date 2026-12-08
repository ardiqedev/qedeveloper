document.querySelectorAll(".order-project-detail-button").forEach((button) => {
  const dialog = document.getElementById(button.getAttribute("aria-controls"));

  button.addEventListener("click", () => {
    dialog.querySelectorAll("details[open]").forEach((details) => {
      details.open = false;
    });
    dialog.showModal();
    dialog.scrollTop = 0;
  });
});

const consultationForm = document.getElementById("consultation-form");
const consultationPreview = document.getElementById("consultation-preview");
const consultationMessage = document.getElementById("consultation-message");
const consultationWhatsApp = document.getElementById("consultation-whatsapp");
const consultationWhatsAppNote = document.getElementById("consultation-whatsapp-note");
const consultationStatus = document.getElementById("consultation-status");
const consultationReference = document.getElementById("consultation-reference");
const consultationProjectName = consultationReference.querySelector("strong");
const consultationPurpose = consultationForm.elements.namedItem("purpose");
const consultationAdaptation = consultationForm.elements.namedItem("adaptation");
const floatingConsultation = document.querySelector(".order-floating-consultation");
const consultationFields = [
  ["name", "Nama"],
  ["organization", "Usaha / Instansi"],
  ["purpose", "Aplikasi yang dibutuhkan dan masalahnya"],
  ["adaptation", "Bagian yang ingin digunakan atau disesuaikan"],
  ["users", "Pengguna dan tugasnya"],
  ["workflow", "Proses saat ini dan alur yang diinginkan"],
  ["priorities", "Fitur prioritas"],
  ["data", "Contoh data dan hasil yang dibutuhkan"],
  ["constraints", "Target waktu, anggaran, atau referensi"],
];
const consultationProjectFields = consultationFields
  .filter(([name]) => name !== "name" && name !== "organization")
  .map(([name]) => consultationForm.elements.namedItem(name));
const consultationProjectAnswers = new Map();

consultationForm.querySelector('button[type="submit"]').disabled = false;

const consultationVisibility = new IntersectionObserver(([entry]) => {
  floatingConsultation.hidden = entry.isIntersecting;
});
consultationVisibility.observe(document.getElementById("konsultasi"));

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add("order-reveal-in");
      revealObserver.unobserve(entry.target);
    }
  });

  document.querySelectorAll(
    ".order-heading, .order-solution-grid > li, .order-project, .order-timeline, .order-cost, .order-consultation"
  ).forEach((section) => {
    revealObserver.observe(section);
  });
}

document.querySelectorAll("[data-consultation-project]").forEach((link) => {
  link.addEventListener("click", () => {
    link.closest("dialog")?.close();
    const project = link.dataset.consultationProject;
    const previousProject = consultationProjectName.textContent;
    if (previousProject === project) return;

    consultationProjectAnswers.set(
      previousProject,
      new Map(consultationProjectFields.map((field) => [field.name, field.value]))
    );

    const savedAnswers = consultationProjectAnswers.get(project);
    for (const field of consultationProjectFields) {
      field.value = savedAnswers?.get(field.name) ?? "";
      field.setCustomValidity("");
    }

    const hasProject = project !== "";
    consultationProjectName.textContent = project;
    consultationReference.hidden = !hasProject;
    consultationPurpose.disabled = hasProject;
    consultationPurpose.closest("label").hidden = hasProject;
    consultationAdaptation.disabled = !hasProject;
    consultationAdaptation.closest("label").hidden = !hasProject;
    consultationPreview.hidden = true;
  });
});

consultationForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const answers = new FormData(consultationForm);
  const missingAnswer = [...consultationForm.querySelectorAll("[required]:enabled")].find((field) => !field.value.trim());
  if (missingAnswer) {
    missingAnswer.setCustomValidity("Isi bagian ini untuk melanjutkan.");
    missingAnswer.reportValidity();
    return;
  }
  const lines = ["Halo QEDeveloper, saya ingin konsultasi pembuatan aplikasi custom."];
  const project = consultationProjectName.textContent;
  if (project) lines.push("Referensi proyek\n" + project);

  for (const [name, label] of consultationFields) {
    const answer = answers.get(name)?.trim();
    if (answer) lines.push(label + "\n" + answer);
  }

  consultationMessage.value = lines.join("\n\n");
  consultationStatus.textContent = "";
  const number = consultationForm.dataset.whatsappNumber.trim();
  const hasNumber = /^[1-9]\d{7,14}$/.test(number);
  consultationWhatsApp.hidden = !hasNumber;
  consultationWhatsAppNote.hidden = hasNumber;

  if (hasNumber) {
    consultationWhatsApp.href = "https://wa.me/" + number + "?text=" + encodeURIComponent(consultationMessage.value);
  } else {
    consultationWhatsApp.removeAttribute("href");
  }

  consultationPreview.hidden = false;
  consultationMessage.focus();
});

consultationForm.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
  consultationPreview.hidden = true;
});

document.getElementById("consultation-copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(consultationMessage.value);
    consultationStatus.textContent = "Draf pesan disalin.";
  } catch {
    consultationMessage.focus();
    consultationMessage.select();
    consultationStatus.textContent = "Teks sudah dipilih. Salin dengan Ctrl+C atau menu Salin.";
  }
});
