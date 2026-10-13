# Sem5_JiPP_Micro
## Projekt gry na micro:bit

Głównym elementem projektu jest zręcznościowa gra działająca na mikrokontrolerze micro:bit. Rozgrywka polega na ciągłym unikaniu nadciągających przeszkód, a użytkownicy rywalizują o przetrwanie jak najdłuższego czasu na wzór klasycznych automatów. Gdy gracz zakończy swój bieg, wpisuje na urządzeniu swój unikalny identyfikator.


## Łączność i przesyłanie wyników

Z uwagi na brak modułu bezprzewodowego w micro:bicie, transfer danych do komputera odbywa się za pomocą przewodu USB. Informacja o zdobytym wyniku oraz nicku wędruje przez port szeregowy wprost do otwartej karty w przeglądarce. Obsługa standardu Web Serial pozwala na bezpośredni odczyt tych parametrów przez stronę, bez konieczności instalowania jakichkolwiek dodatkowych programów przez użytkownika. Po pomyślnym odebraniu pakietu danych witryna natychmiast wysyła je dalej, do interfejsu API.

## Technologia

Logika samej gry jest programowana przy użyciu platformy MakeCode. Część serwerowa (API) oraz interfejs dla użytkownika zostały połączone w jednym projekcie, który oparto na frameworku Next.js. Gromadzenie statystyk i profili graczy zapewni baza danych Microsoft SQL Server, do której będą spływać wszystkie rekordy.


## Wizualizacja tablicy liderów

Wszystkie rezultaty zapisane w bazie zasilają główną, globalną tablicę wyników dostępną dla każdego na stronie internetowej. Oprócz tego mikrokontroler posiada funkcję lokalnego informowania o najlepszych – po każdej zakończonej partii na wbudowanej matrycy LED przewijają się pseudonimy trzech topowych graczy. 

