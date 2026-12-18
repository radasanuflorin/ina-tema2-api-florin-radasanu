# 📺 TV Explorer – Integrare TVMaze API

Aplicație web care caută și afișează informații despre seriale TV folosind **TVMaze API**.
Proiect realizat pentru **Tema 2 – Integrare API, Prompt Engineering și flux profesional Git/GitHub** (disciplina Informatică Aplicată).

🌐 **Demo live (GitHub Pages):** https://radasanuflorin.github.io/ina-tema2-api-florin-radasanu/

## 🔗 API ales

- **Nume:** TVMaze API (nr. 17 din lista temei – Seriale TV)
- **Documentație:** https://www.tvmaze.com/api
- **Endpoint-uri folosite:**
  - `GET https://api.tvmaze.com/shows/{id}` – serial după ID (ID aleator 1–240)
  - `GET https://api.tvmaze.com/singlesearch/shows?q={nume}` – cel mai bun rezultat pentru un nume
- **Autentificare:** nu este necesară (No Auth), CORS activat.

### Chei JSON extrase

| Cheie JSON | Unde apare în pagină |
|---|---|
| `name` | titlul cardului |
| `summary` | descrierea (curățată de tag-uri HTML) |
| `image.medium` | posterul (`<img alt="...">`) |
| `status` | badge colorat (Running / Ended) |
| `id`, `language`, `genres`, `premiered` | tabelul de metadate |
| `network.name` / `webChannel.name` | rețea TV sau platformă de streaming |
| `rating.average` | rating din 10 |
| `url` | link „Vezi pe TVMaze” |

## ✨ Funcționalități

- Cele 4 tipuri de elemente DOM: **text** (titlu, descriere), **media** (poster + badge), **tabel** (6 metadate), **control** (input de căutare + 2 butoane).
- Cerere `fetch()` cu `async/await`, verificare `response.ok` și `try/catch/finally`.
- Indicator **Loading** (spinner + butoane dezactivate) și **casetă de eroare** direct în pagină.
- Log-uri în consola **F12**: pornire cerere, date primite, eroare.
- Tratarea datelor lipsă: poster înlocuitor, „Fără rating”, `webChannel` pentru Netflix etc.
- **Bonus:** listă de **favorite** salvată în `localStorage` și temă **Dark/Light** persistentă.
- Design responsive (card pe două coloane → o coloană pe mobil).

## 🚀 Pași de utilizare

1. Clonează repository-ul:
   ```bash
   git clone https://github.com/radasanuflorin/ina-tema2-api-florin-radasanu.git
   ```
2. Deschide `index.html` în browser (sau folosește extensia Live Server din VS Code).
3. Apasă **🎲 Serial aleator** sau scrie un nume (ex. `Friends`) și apasă **Caută** / Enter.
4. Apasă **☆ Adaugă la favorite** pentru a salva serialul; favoritele rămân și după refresh.
5. Butonul 🌙 / ☀️ din colțul dreapta-sus schimbă tema.
6. Deschide **F12 → Console** pentru log-uri, sau **F12 → Network → Offline** pentru a testa mesajul de eroare.

## 🗂️ Structura proiectului

```
index.html   – structura paginii (cele 4 zone DOM)
style.css    – design card, tabel, stări Loading/Eroare, temă dark, responsive
script.js    – fetch, randare DOM, tratare erori, favorite, temă
README.md    – documentația proiectului
```

## Autor și API integrat

- **Autor:** Rădășanu Florin Cristian
- **Curs:** Informatică Aplicată – InA@C1 (2026–2027)
- **API integrat:** TVMaze API (nr. 17) – https://www.tvmaze.com/api
