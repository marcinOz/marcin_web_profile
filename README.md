# INKED · Postać 3D

W katalogu repozytorium uruchom `npm ci`, potem `npm run dev -- --hostname 127.0.0.1 --port 3030`. Sprawdzone na Node 24.3.0. Wymagany jest Node.js 24.

## Zakres próby

Przewiń stronę lub wybierz Androida na portrecie. Przeciągnij poziomo lub użyj strzałek, żeby obrócić przedramię. Home resetuje obrót. Kliknij Androida, aby otworzyć tekst, lub znak zespołu, aby wejść do historii Netguru. Escape zamyka panel. Zmiana języka zachowuje ujęcie. Każdy z siedmiu rozdziałów ma własny tatuaż. Po publikacjach i wystąpieniach przewiń do tarczy z wynikami, a następnie do fali, która zmienia się w góry z czterema gwiazdami. To ostatnie ujęcie na przedramieniu.

## Blender

Aplikacja ładuje public/forearm.glb. Model powstał w układzie współrzędnych portretu. Zachowaj siatkę Forearm, UV i atrybut _centre, który wyznacza oś obrotu kolejnych przekrojów. Źródłem jest art/forearm.blend. Pliki art/marcin.blend i public/marcin.glb zawierają wcześniejszy model całej postaci.

Po załadowaniu modelu przedramię 3D i wektorowe wykończenie mankietu zastępują odpowiedni fragment ilustracji. Android macha w pierwszej części przewinięcia, następnie obrót odsłania znak zespołu. Znak zamienia się w okrąg odsłaniający scenę Netguru z app/Portal.tsx. Ilustracja public/netguru.webp pochodzi z ImageGen. Otaczają ją pierścienie i światła rozmieszczone w przestrzeni CSS 3D. Po trzecim etapie portal zamyka się, a linia tuszu prowadzi przez szew UV do kompasu PM. Kliknięcie kompasu otwiera opis podejścia do produktu. Po kompasie kamera podąża za tuszem do sieci neuronowej. Impulsy zbiegają się na obwodzie portalu OLX. Po ostatnim kroku OLX kamera wraca do przedramienia i schodzi do kropli Impact. Trzy fale podkreślają odnośniki do wystąpienia i artykułów w app/impact.ts. Ilustracja public/olx.webp powstała w ImageGen. Treść obu historii znajduje się w app/netguru.ts i app/olx.ts. scene/Ink.ts rysuje kolejne pozy na teksturze UV w scene/material.ts. Przy ograniczonym ruchu i braku WebGL pozostaje ilustracja.

Poniższa komenda odtwarza i nadpisuje oba pliki przedramienia. Przed uruchomieniem zachowaj kopię ewentualnych ręcznych zmian.

    uv run --python 3.11 --with bpy==4.5.3 --with 'numpy<2' python art/forearm.py

## Kontrola

- `npm test` sprawdza dane PL i EN oraz format linków.
- `npm run test:browser` uruchamia lokalny Chrome przez Playwright. Sprawdza wybór, obrót, klawiaturę, zmianę języka i warianty bez animacji.
- `npm run build` i `npm run start -- --hostname 127.0.0.1 --port 3031` uruchamiają wersję produkcyjną. W drugim terminalu wykonaj `URL=http://127.0.0.1:3031 npm run test:perf`.

- `node tests/check-frames.mjs` zapisuje kadry dla każdego z dwóch rozmiarów ekranu w /tmp.

## Cloud Run

Obraz produkcyjny buduje `Dockerfile`. Wdrożenie ze źródeł wykonuje `gcloud run deploy personal-page --source . --project gen-lang-client-0214569817 --region us-west1 --allow-unauthenticated`.
