# Sem5_JiPP_Micro

## Projekt gry na micro:bit

Głównym elementem projektu jest zręcznościowa gra działająca na mikrokontrolerze micro:bit. Rozgrywka polega na ciągłym unikaniu nadciągających przeszkód przy użyciu wbudowanych przycisków, a użytkownicy rywalizują o przetrwanie jak najdłuższego czasu na wzór klasycznych automatów arcade. Po zakończeniu biegu gracz wprowadza bezpośrednio na urządzeniu swój krótki, unikalny identyfikator (nick).

## Łączność i przesyłanie wyników

W celu uproszczenia architektury i wyeliminowania dodatkowych bramek sprzętowych, do komunikacji z komputerem wybrano bezpośrednie połączenie przewodowe USB z wykorzystaniem standardu Web Serial API (transmisja szeregowa UART). Po zakończeniu rozgrywki pakiet danych zawierający identyfikator gracza oraz zdobyty wynik trafia przez port szeregowy wprost do otwartej karty w przeglądarce — bez konieczności instalowania dodatkowego oprogramowania na komputerze.

Witryna po odebraniu ramki danych natychmiast przesyła ją w formacie JSON do interfejsu REST API. Po zapisaniu rekordu serwer zwraca zaktualizowaną czołówkę rankingu, którą przeglądarka odsyła tym samym połączeniem szeregowym z powrotem do mikrokontrolera.

## Technologia

Logika samej gry oraz obsługa matrycy LED i komunikacji szeregowej są programowane przy użyciu platformy MakeCode. Część serwerowa (API) oraz interfejs użytkownika (klient z obsługą Web Serial) zostały połączone w ramach jednego projektu opartego na frameworku Next.js. Za trwałe gromadzenie statystyk, wyników i identyfikatorów graczy odpowiada relacyjna baza danych Microsoft SQL Server.

## Wizualizacja tablicy liderów

Wszystkie rezultaty zapisane w bazie zasilają globalną tablicę wyników (w tym zestawienie Top 10) dostępną publicznie na stronie internetowej. Oprócz tego mikrokontroler realizuje funkcję lokalnego podglądu rywalizacji — po każdej zakończonej partii oraz odebraniu danych zwrotnych na wbudowanej matrycy 5×5 LED przewijają się identyfikatory trzech najlepszych graczy (ograniczenie do podium wynika z zachowania czytelności i krótkiego czasu wyświetlania na ekranie LED).
