# Third-party notices

## Arena

- **Razzia**, https://github.com/Ralex91/Razzia, version 4.1.1, MIT licence, copyright (c) 2024 Ralex. Soki includes the Razzia source code in the `razzia/` folder (with its licence in `razzia/LICENSE`), including its sounds, and has modified it: sign-in through Soki accounts, per-user quizzes, results and media, a Soki theme with Arabic and right-to-left support, removal of its logo, background and password login, Soki profile pictures, a Soki-style host studio, kick, ban and unban, a hide-scores mode, a liquid QR code with the Soki cat, and a base path (`/arena-app`).

## Studio

- **JSXGraph** (interactive geometry and graphs), https://github.com/jsxgraph/jsxgraph, version 1.14.4, MIT or LGPL-3.0-or-later (Soki uses it under the MIT licence). Copied into `public/studio/jsxgraph.css`.
- **matter-js** (2D physics engine), https://github.com/liabru/matter-js, version 0.20.0, MIT licence, copyright (c) Liam Brummitt.

The graphing calculator only imitates the look of Desmos and contains no Desmos code. The physics and chemistry labs are original code written for Soki.

## Courses

- **KaTeX** (maths typesetting), https://github.com/KaTeX/KaTeX, MIT licence, copyright (c) 2013-2020 Khan Academy and other contributors. Used for the formulas in lessons.
- The lesson "Limites et continuité" (2 Bac Sciences Mathématiques) is rewritten from the course PDF of Prof SOUHAIL Mohamed, Lycée Ibnou Batouta.
- **MathLive** (math input), https://github.com/arnog/mathlive, MIT licence, copyright (c) 2017-present Arno Gourdol. Used for the answer fields and the math keyboard of exam pages; its fonts are copied to `public/studio/mathlive/fonts/` by `tools/copy-studio-assets.mjs` and served by Soki.
- **qrcode.react** (QR codes), https://github.com/zpao/qrcode.react, ISC licence, copyright (c) 2015 Paul O'Shannessy. Used to compute the QR codes of the share sheet; the rounded Soki look is drawn by Soki.
- **Rubik** (typeface), https://github.com/googlefonts/rubik, SIL Open Font License 1.1. Soki loads it through `next/font`. The printable lesson page (`public/print/`, used by the Download PDF button and by `../soki-pdf/`) carries copies of the Rubik files and of KaTeX (with its licence) so it works offline.


## Community pictures

The official community pictures in `public/community/` are photographs from Wikimedia Commons, resized to 900 px wide:

- soki-community-pc.jpg, "A physics laboratory" by Jeremyida002, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:A_physics_laboratory.jpg
- soki-community-svt.jpg, "Bryum capillare leaf cells" by Des_Callaghan, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Bryum_capillare_leaf_cells.jpg
- soki-community-sm.jpg, "Mathematics (cryptography) on a blackboard" by David Malone, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Mathematics_(cryptography)_on_a_blackboard.jpg
- soki-community-lettres.jpg, "Biblioteca Capitolare (Verona), shelves of old books" by Punteador, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Biblioteca_Capitolare_(Verona)_%E2%80%93_shelves_of_old_books.jpg
- soki-community-tawjih.jpg, "Keio University Hiyoshi Campus (2)" by Kakidai, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Keio_University_Hiyoshi_Campus_(2).jpg
- soki-community-code.jpg, "RustCodeOnScreen" by Slashme, CC0, https://commons.wikimedia.org/wiki/File:RustCodeOnScreen.jpg

These are test pictures. Communities created by users use the pictures their owners upload.

## Quiz pictures

The cover pictures of the quizzes in `public/quiz/` are photographs and scans from Wikimedia Commons, resized to 900 px wide:

- soki-quiz-derivees.jpg, "Blackboard bold on a blackboard" by Jacob Rus, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Blackboard_bold_on_a_blackboard.jpg
- soki-quiz-ondes.jpg, "Ripples waves bee" by Bogdan (author assumed from the copyright claims), CC BY-SA 3.0, https://commons.wikimedia.org/wiki/File:Ripples_waves_bee.jpg
- soki-quiz-ln.jpg, "2023 Suwak logarytmiczny (2)" by Jacek Halicki, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:2023_Suwak_logarytmiczny_(2).jpg
- soki-quiz-svt-energie.jpg, "Closeup of an Oregon oxalis leaf, water and sunlight photosynthesis" (NARA 555032), public domain, https://commons.wikimedia.org/wiki/File:CLOSEUP_OF_AN_OREGON_OXALIS_LEAF,_WATER_AND_SUNLIGHT_PHOTOSYNTHESIS,_THE_ALCHEMY_OF_THE_GREEN_LEAF,_IN_THE_QUEETS..._-_NARA_-_555032.jpg
- geo-maroc.jpg, "Arhbalou High Atlas Al Haouz Morocco" by Timothy A. Gonsalves, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Arhbalou_High_Atlas_Al_Haouz_Morocco_Oct25_A7CR_08381.jpg
- general-ar.jpg, "Mappe Monde ou Description du Globe Terrestre" by Nicolas and Guillaume Sanson, public domain, https://commons.wikimedia.org/wiki/File:Mappe_Monde_ou_Description_du_Globe_Terrestre._(World_Map_or_Description_of_Terrestrial_Globe.)_(IA_dr_mappe-monde-ou-description-du-globe-terrestre-world-map-or-description-of-9741116).jpg
- mental-maths.jpg, "Red Bead Abacus Display" by Aliva Sahoo, CC BY 4.0, https://commons.wikimedia.org/wiki/File:Red_Bead_Abacus_Display.jpg
- physics-basics.jpg, "Newton's Cradle" by Sheila Sund, CC BY 2.0, https://commons.wikimedia.org/wiki/File:Newton%27s_Cradle_(15221366308).jpg
- python-basics.jpg, "Screen-python-code-matplotlib-physics-simulation" by MikeRun, CC BY-SA 4.0, https://commons.wikimedia.org/wiki/File:Screen-python-code-matplotlib-physics-simulation.jpg

Quizzes created by users use the pictures their owners upload.

## Windows app

`desktop/` is built with [Tauri](https://github.com/tauri-apps/tauri) and its notification, single-instance and window-state plugins (MIT or Apache-2.0), and the `open`, `serde`, `serde_json` and `webview2-com` crates (MIT or Apache-2.0).

## Developer directory (/dev)

`public/dev/` and `frontend/features/dev/data/` are a saved copy of GitHub information for the listed projects: repository figures, social preview pictures, owner avatars, README texts and some README pictures. Each belongs to its authors under the project's own licence, and every page links back to the repository. Refresh with `node tools/dev-snapshot.mjs <slug>` (needs a signed-in `gh`).
