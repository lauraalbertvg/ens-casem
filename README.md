# Ens casem! · Laura i Albert

Web de la boda, publicada amb GitHub Pages.

- `index.html` – contingut de la pàgina (textos, horari, enllaç de confirmació)
- `style.css` – estil (colors i tipografies de la invitació)
- `script.js` – compte enrere i petits detalls
- `img/` – il·lustracions d'aquarel·la i monograma de la invitació

## Coses per completar
- **Horari:** a `index.html`, secció `EL DIA`, copieu el bloc `<li>` comentat per afegir aperitiu, sopar, ball...
- **Confirmació:** el formulari de la web envia les respostes a un Google Forms. Cal crear-lo i posar-ne les dades a `script.js` (`GOOGLE_FORM`).

## Connectar el formulari de confirmació amb Google Forms
1. Creeu un Google Forms amb aquestes preguntes, en aquest ordre:
   | Pregunta | Tipus |
   |---|---|
   | Nom i cognoms | Resposta curta (obligatòria) |
   | Vindràs? | Opció múltiple: `Sí, hi seré!` / `No podré venir` (text exacte) |
   | Adults | Resposta curta |
   | Nens | Resposta curta |
   | Persones (nom i al·lèrgies de cadascú) | Paràgraf |
   | Resum d'al·lèrgies | Paràgraf |
   | Un missatge per als nuvis | Paràgraf |
2. A **Configuració**, desactiveu "Recopila adreces electròniques" i "Limita a 1 resposta" (no han d'iniciar sessió a Google).
3. A **Respostes → Enllaça amb Fulls de càlcul** per tenir-ho tot en un Excel de Google.
4. Feu clic a **Envia → icona d'enllaç** i copieu l'enllaç del formulari.
5. Amb aquest enllaç es completen `action` i els `entry.XXXX` de `script.js`.
