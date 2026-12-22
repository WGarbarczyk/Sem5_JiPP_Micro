# Sem5_JiPP_Micro

## Projekt gry na micro:bit

Głównym elementem projektu jest zręcznościowa gra działająca na mikrokontrolerze BBC micro:bit (`microbit/main.ts`). Po uruchomieniu na ekranie startowym wyświetlane jest serce, a rozgrywka polega na unikaniu nadciągających przeszkód przy użyciu wbudowanych przycisków na wzór klasycznych automatów arcade. Po zakończeniu biegu gracz wprowadza bezpośrednio na urządzeniu swój 3-literowy identyfikator (nick).

## Technologia

* **Warstwa wbudowana (Embedded):** BBC micro:bit programowany na platformie MakeCode w języku TypeScript (`microbit/main.ts` — logika gry, obsługa matrycy 5×5 LED, wybór 3-literowego nicku, komunikacja radiowa).
* **Backend i baza danych:** Supabase — zarządzana baza danych **PostgreSQL** (`backend/schema.sql`, tabela `public.wyniki` z włączonym mechanizmem RLS — Row Level Security) oraz automatycznie generowane **REST API**.
* **Frontend:** Statyczna strona internetowa w czystym **HTML, CSS i JavaScript** (`frontend/`), pobierająca wyniki bezpośrednio z REST API Supabase przez `fetch`, hostowana na platformie **Netlify**.
* **Testowanie API:** Postman (wersja webowa) — weryfikacja żądań `POST` (`201 Created`) i `GET` (`200 OK`).

## Struktura repozytorium

* `microbit/main.ts` — kod gry dla BBC micro:bit (TypeScript / MakeCode).
* `backend/schema.sql` — skrypt SQL tworzący tabelę `public.wyniki` oraz polityki dostępu RLS w Supabase.
* `frontend/` — statyczny panel rankingu Top 10 (`index.html`, `style.css`, `app.js`).
* `docs/` — diagramy architektury C4.

## Łączność, baza danych i API

Aplikacja korzysta z gotowego REST API wystawianego przez Supabase bez osobnego serwera pośredniego:

* **Endpoint:** `https://jlddrcpkxvbajqltbigj.supabase.co/rest/v1/wyniki`
* **Autoryzacja:** publiczny klucz `sb_publishable_...` przekazywany wyłącznie w nagłówku `apikey` (nie w `Authorization: Bearer`). Klucz `secret` nie jest używany po stronie klienta ani przechowywany w repozytorium.
* **Struktura tabeli `public.wyniki`:**
  * `record_id` (`bigint`, klucz główny, generowany automatycznie)
  * `id` (`text`, wymagane, niepuste — 3-literowy nick gracza)
  * `wynik` (`integer`, wymagane, `>= 0`)
  * `created_at` (`timestamptz`, domyślnie `now()`)
* **Polityki dostępu (RLS):** rola `anon` ma uprawnienia wyłącznie do odczytu (`SELECT`) oraz dodawania nowych rekordów (`INSERT` z walidacją niepustego nicku i wyniku `>= 0`). Edycja (`UPDATE`) i usuwanie (`DELETE`) są zablokowane.

### Obsługiwane operacje

* **Zapis wyniku (`POST`):**
  * URL: `/rest/v1/wyniki`
  * Nagłówki: `apikey: <klucz_sb_publishable>`, `Content-Type: application/json` (opcjonalnie `Prefer: return=representation`)
  * Ciało JSON: `{"id": "AAA", "wynik": 12}`
* **Odczyt rankingu Top 10 (`GET`):**
  * URL: `/rest/v1/wyniki?select=id,wynik,created_at&order=wynik.desc,created_at.asc&limit=10`
  * Nagłówki: `apikey: <klucz_sb_publishable>`

### Integracja warstwy sprzętowej

Na samym urządzeniu BBC micro:bit zaimplementowano lokalny oraz radiowy podgląd podium (Top 3). Zapis i odczyt w chmurowym API Supabase zostały zweryfikowane w Postmanie oraz przez panel webowy na Netlify. Przesyłanie wyników bezpośrednio ze sprzętu do endpointu `POST /rest/v1/wyniki` może zostać dodatkowo spięte przez mostek komunikacyjny (np. USB/radio lub opcjonalną bramkę Arduino Uno).

## Wizualizacja tablicy liderów

Wszystkie rezultaty zapisane w bazie zasilają publiczną stronę **RANKING TOP 10** dostępną pod adresem: `https://sem5-jipp-micro.netlify.app`.

* Minimalistyczny, ciemny interfejs prezentuje 10 najlepszych wyników (sortowanie malejąco po wyniku, przy remisie starszy wpis ma pierwszeństwo), z wyraźnym wyróżnieniem podium (Top 3) oraz przyciskiem ręcznego odświeżania danych.
* Oprócz strony internetowej mikrokontroler realizuje lokalny i radiowy podgląd rywalizacji — po zakończonej partii na matrycy 5×5 LED przewijają się 3 najlepsze wyniki (ograniczenie do podium wynika z czytelności i czasu wyświetlania na ekranie LED).

## Architektura systemu (Diagramy C4)

### Poziom 1: Diagram Kontekstu
![Diagram Kontekstu (Poziom 1)](docs/DiagramKontekstu_1.png)

### Poziom 2: Diagram Kontenerów
![Diagram Kontenerów (Poziom 2)](docs/DiagramKontenerów_2.png)
