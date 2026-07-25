// ==========================
// Mobile Menu
// ==========================

const menuIcon = document.querySelector("#menu-icon");
const navbar = document.querySelector(".navbar");

menuIcon.onclick = () => {
    navbar.classList.toggle("active");
};


// ==========================
// Typing Effect
// ==========================

const typingText = document.querySelector(".typing-text");

const words = [
    "Python Developer",
    "B.Tech IT Student",
    "Web Learner",
    "Problem Solver"
];

let wordIndex = 0;
let charIndex = 0;
let deleting = false;

function typeEffect() {

    const currentWord = words[wordIndex];

    if (!deleting) {
        typingText.textContent = currentWord.substring(0, charIndex++);
    } else {
        typingText.textContent = currentWord.substring(0, charIndex--);
    }

    let speed = deleting ? 60 : 120;

    if (!deleting && charIndex === currentWord.length + 1) {
        deleting = true;
        speed = 1200;
    }

    if (deleting && charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
    }

    setTimeout(typeEffect, speed);
}

typeEffect();


// ==========================
// Scroll Animation
// ==========================

const sections = document.querySelectorAll("section");

const observer = new IntersectionObserver((entries) => {

    entries.forEach((entry) => {

        if (entry.isIntersecting) {

            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";

        }

    });

}, {
    threshold: 0.2
});

sections.forEach((section) => {

    section.style.opacity = "0";
    section.style.transform = "translateY(60px)";
    section.style.transition = "0.8s";

    observer.observe(section);

});


// ==========================
// Scroll To Top Button
// ==========================

const topBtn = document.getElementById("scrollTopBtn");

window.onscroll = function () {

    if (document.documentElement.scrollTop > 300) {

        topBtn.style.display = "block";

    } else {

        topBtn.style.display = "none";

    }

};

topBtn.onclick = function () {

    window.scrollTo({

        top: 0,
        behavior: "smooth"

    });

};


// ==========================
// Active Navbar
// ==========================

const navLinks = document.querySelectorAll(".navbar a");

window.addEventListener("scroll", () => {

    let current = "";

    sections.forEach(section => {

        const sectionTop = section.offsetTop - 150;

        if (window.scrollY >= sectionTop) {

            current = section.getAttribute("id");

        }

    });

    navLinks.forEach(link => {

        link.classList.remove("active");

        if (link.getAttribute("href") === "#" + current) {

            link.classList.add("active");

        }

    });

});


// ==========================
// FIREBASE / FIRESTORE
// ==========================
// Everything below is optional and self-contained: if firebase-config.js
// still has placeholder keys, or the network call fails, the page just
// keeps showing the static fallback cards already in the HTML.

import { db } from "./firebase-config.js";

import {
    collection,
    getDocs,
    addDoc,
    doc,
    setDoc,
    getDoc,
    increment,
    serverTimestamp,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";


// ---- Load Projects from Firestore ----
// Firestore collection: "projects"
// Each document: { title, description, link, order }

async function loadProjects() {

    const container = document.getElementById("projects-container");

    try {

        const q = query(collection(db, "projects"), orderBy("order", "asc"));
        const snapshot = await getDocs(q);

        if (snapshot.empty) return; // keep the static fallback card

        // Data arrived — remove the fallback and render real cards
        document.getElementById("projects-fallback")?.remove();

        snapshot.forEach((docSnap) => {

            const project = docSnap.data();

            const card = document.createElement("div");
            card.className = "project-card";

            card.innerHTML = `
                <h3>${project.title ?? "Untitled Project"}</h3>
                <p>${project.description ?? ""}</p>
                ${project.link ? `<a href="${project.link}" target="_blank" class="btn">View Project</a>` : ""}
            `;

            container.appendChild(card);

        });

    } catch (err) {

        // Firebase not configured yet, or offline — fail silently,
        // static fallback card stays visible
        console.warn("Projects could not be loaded from Firestore:", err.message);

    }

}


// ---- Load Certificates from Firestore ----
// Firestore collection: "certificates"
// Each document: { title, fileUrl, order }

async function loadCertificates() {

    const container = document.getElementById("certificates-container");

    try {

        const q = query(collection(db, "certificates"), orderBy("order", "asc"));
        const snapshot = await getDocs(q);

        if (snapshot.empty) return;

        document.getElementById("certificates-fallback")?.remove();

        snapshot.forEach((docSnap) => {

            const cert = docSnap.data();

            const card = document.createElement("div");
            card.className = "certificate-card";

            card.innerHTML = `
                <h3>${cert.title ?? "Certificate"}</h3>
                <p>Click below to view certificate.</p>
                <a href="${cert.fileUrl}" target="_blank" class="btn">View Certificate</a>
            `;

            container.appendChild(card);

        });

    } catch (err) {

        console.warn("Certificates could not be loaded from Firestore:", err.message);

    }

}


// ---- Contact Form -> Firestore ----
// Writes each submission as a document in the "messages" collection

const contactForm = document.getElementById("contact-form");

if (contactForm) {

    contactForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const nameInput = document.getElementById("cf-name");
        const emailInput = document.getElementById("cf-email");
        const messageInput = document.getElementById("cf-message");
        const statusEl = document.getElementById("cf-status");
        const submitBtn = document.getElementById("cf-submit");

        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";

        try {

            await addDoc(collection(db, "messages"), {
                name: nameInput.value.trim(),
                email: emailInput.value.trim(),
                message: messageInput.value.trim(),
                createdAt: serverTimestamp()
            });

            statusEl.textContent = "Message sent — thank you!";
            statusEl.style.color = "#4ade80";

            contactForm.reset();

        } catch (err) {

            console.error("Message could not be sent:", err);

            statusEl.textContent = "Couldn't send right now — please email me directly instead.";
            statusEl.style.color = "#f87171";

        } finally {

            submitBtn.disabled = false;
            submitBtn.textContent = "Send Message";

        }

    });

}


// ---- Simple Visit Counter ----
// Firestore doc: analytics/pageViews { count: number }

async function trackVisit() {

    try {

        const ref = doc(db, "analytics", "pageViews");
        const snap = await getDoc(ref);

        if (snap.exists()) {
            await setDoc(ref, { count: increment(1) }, { merge: true });
        } else {
            await setDoc(ref, { count: 1 });
        }

    } catch (err) {

        console.warn("Visit could not be tracked:", err.message);

    }

}


// Run the Firestore-powered features once the page loads
loadProjects();
loadCertificates();
trackVisit();
