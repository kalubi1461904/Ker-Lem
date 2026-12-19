// Configuration : remplacez ce numéro par le numéro WhatsApp officiel de Kër Lem
// Format international sans +, espace ni tiret. Exemple : 2217XXXXXXXX
const WHATSAPP_NUMBER = "";

const whatsappLink = document.getElementById("whatsapp-link");
if (WHATSAPP_NUMBER) {
  const message = encodeURIComponent("Bonjour Kër Lem, je souhaite avoir des informations sur vos produits et les modalités de commande.");
  whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
} else {
  whatsappLink.href = "https://wa.me/?text=" + encodeURIComponent("Bonjour Kër Lem, je souhaite avoir des informations sur vos produits et les modalités de commande.");
}

document.getElementById("year").textContent = new Date().getFullYear();

const toggle = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
toggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", String(isOpen));
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
}));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));