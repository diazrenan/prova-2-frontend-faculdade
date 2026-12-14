import React from "react";

const NAV_LINKS = [
  { href: "/addresses.html", label: "Endereços" },
  { href: "/courses.html", label: "Cursos" },
  { href: "/enrollments.html", label: "Matrículas" },
  { href: "/search.html", label: "Busca" },
  { href: "/chat.html", label: "Chat" },
];

const Header: React.FC = () => (
  <header style={styles.header}>
    <span style={styles.brand}>📚 ProvaApp</span>
    <nav style={styles.nav}>
      {NAV_LINKS.map((link) => (
        <a key={link.href} href={link.href} style={styles.link}>
          {link.label}
        </a>
      ))}
    </nav>
  </header>
);

const styles: Record<string, React.CSSProperties> = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 24px",
    background: "#1e293b",
    color: "#f8fafc",
  },
  brand: {
    fontSize: "1.2rem",
    fontWeight: 700,
  },
  nav: {
    display: "flex",
    gap: "16px",
  },
  link: {
    color: "#94a3b8",
    textDecoration: "none",
    fontSize: "0.95rem",
  },
};

export default Header;
