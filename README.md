# Sem5_JiPP_Micro

## Projekt gry na micro:bit

Głównym elementem projektu jest zręcznościowa gra działająca na mikrokontrolerze BBC micro:bit. Rozgrywka polega na ciągłym unikaniu nadciągających przeszkód przy użyciu wbudowanych przycisków, a użytkownicy rywalizują o przetrwanie jak najdłuższego czasu na wzór klasycznych automatów arcade. Po zakończeniu biegu gracz wprowadza bezpośrednio na urządzeniu swój krótki, unikalny identyfikator (nick).

## Łączność i przesyłanie wyników

Komunikacja między warstwą sprzętową a serwerem odbywa się dwuetapowo:
1. **micro:bit → Arduino Uno (UART / Serial):** Po zakończeniu rozgrywki mikrokontroler micro:bit przesyła przewodowo (portem szeregowym) obiekt zawierający identyfikator gracza oraz zdobyty wynik.
2. **Arduino Uno → Web API (HTTP):** Płytka Arduino pełni rolę bramy integracyjnej (Gateway). Z wykorzystaniem biblioteki `ArduinoHttpClient` wysyła otrzymany obiekt żądaniem `HTTP POST` bezpośrednio na endpoint serwera API, a następnie pobiera z niego aktualną czołówkę rankingu (`HTTP GET`) i odsyła ją z powrotem na micro:bita.

## Technologia

* **Warstwa wbudowana (Embedded):** BBC micro:bit programowany na platformie MakeCode (logika gry, obsługa matrycy LED, komunikacja szeregowa).
* **Brama integracyjna (Gateway):** Arduino Uno (C++ z biblioteką `ArduinoHttpClient`).
* **Backend i Frontend:** Projekt oparty na frameworku Next.js (wspólna aplikacja łącząca interfejs użytkownika z REST API).
* **Baza danych:** Microsoft SQL Server przechowujący identyfikatory graczy, wyniki oraz historię rozgrywek.

## Wizualizacja tablicy liderów

Wszystkie rezultaty zapisane w bazie zasilają globalną tablicę wyników (Top 10) dostępną publicznie na stronie internetowej. Oprócz tego mikrokontroler realizuje funkcję lokalnego podglądu rywalizacji — po każdej zakończonej partii na wbudowanej matrycy 5×5 LED przewijają się identyfikatory trzech najlepszych graczy (ograniczenie do podium wynika z zachowania czytelności i krótkiego czasu wyświetlania na ekranie LED).

## Architektura systemu (Diagramy C4)

### Poziom 1: Diagram Kontekstu
![Diagram Kontekstu (Poziom 1)](docs/DiagramKontekstu_1.png)

### Poziom 2: Diagram Kontenerów
![Diagram Kontenerów (Poziom 2)](docs/DiagramKontenerów_2.png)
