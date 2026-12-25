function showSection(id, el) {

    document.querySelectorAll("section").forEach(function(section) {
        section.classList.remove("active");
    });

    document.getElementById(id).classList.add("active");

    document.querySelectorAll("nav a").forEach(function(link) {
        link.classList.remove("active");
    });

    el.classList.add("active");
}