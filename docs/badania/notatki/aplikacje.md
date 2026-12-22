# Jak aplikacje do samoobserwacji liczą i pokazują korelacje (Bearable, Exist, Daylio, Whoop, Visible, Guava, Oura, How We Feel i inne)

> Uwaga metodologiczna: w tej sesji WebFetch był zablokowany przez sieć (exist.io, bearable.app, whoop.com nie rozwiązywały się). Wszystkie ustalenia pochodzą z wyników wyszukiwarki (fragmentów oficjalnych stron pomocy, dokumentacji API i forów), nie z przeczytania pełnych stron. Liczby i cytaty są takie, jakie podały fragmenty; tam, gdzie fragment był niepełny, piszę to wprost. Daty: część stron pomocy Bearable ma kilka lat (wyszukiwarka oznaczyła je jako „dość stare”), stan na grudzień 2026 może się różnić.

## 1. Jakie dokładnie metody statystyczne stosują (statystyka, ziarnistość czasu, przesunięcie o dzień)

### Takeaway
Dominują dwa wzorce: (a) **różnica średnich „dni z czynnikiem vs dni bez”**, podawana jako procent zmiany (Bearable, Daylio, Whoop) i (b) **współczynnik korelacji liczbowej z p-value** (Exist). Prawie wszyscy liczą na poziomie **dnia** i sprawdzają **przesunięcie o 1 dzień** (następny dzień, a Daylio także dzień poprzedni); tylko Bearable schodzi niżej, do **pór dnia** (PRE/AM/MID/PM), a wiele pomiarów w ciągu dnia (np. energii) **uśrednia**.

### Cited Findings
**Exist.io**
- Korelacja między dwoma „atrybutami” ma dwie miary: **siłę jako procent** i **pewność (confidence) jako 1–5 gwiazdek** — [Exist KB: What are correlations?](https://kb.exist.io/article/37-what-are-correlations)
- API zwraca pola `value` (współczynnik korelacji, −1…+1; ±1 oznacza dokładną zależność liniową), `p` (p-value), `stars`, `offset`, `percentage` i `second_person` (gotowe zdanie po angielsku). Dokumentacja: „stars” to przyjazna liczba całkowita **mapowana z p-value; 5 gwiazdek = p wyraźnie poniżej 0,05**; „wartość poniżej 0,05 jest zwykle uznawana za istotną statystycznie” — [Exist developers: Correlations](https://developer.exist.io/reference/correlations/)
- Typ współczynnika (Pearson vs Spearman) nie pojawił się w żadnym fragmencie — wartości ±1 opisane jako „exact linear relationship” sugerują Pearsona, ale to nie jest potwierdzone — [Exist developers: Correlations](https://developer.exist.io/reference/correlations/)
- Przesunięcie: jeśli korelacja nie zostanie znaleziona **dla tego samego dnia**, Exist sprawdza korelacje **między dwoma kolejnymi dniami** (przykład: czy więcej drinków / tag „alcohol” wpływa na sen następnej nocy). Zalecają logowanie zdarzeń w dniu, w którym się wydarzyły — [Exist KB: Will Exist find correlations across multiple days?](https://kb.exist.io/article/55-will-exist-find-correlations-across-multiple-days)
- Korelacje są przeliczane **raz w tygodniu, w niedziele**; endpoint zwraca korelacje „wygenerowane w ostatnim tygodniu”, z filtrami po atrybucie, sile i pewności — [Exist developers: Correlations](https://developer.exist.io/reference/correlations/)
- Ziarnistość: dzień (atrybuty Exist są dzienne; tagi to tak/nie na dzień) — [Exist: Manual tracking / custom tags](https://exist.io/about/custom-tags/)

**Bearable**
- Metoda: porównanie wyników zdrowia (nastrój, objawy, sen, energia) **w dni, gdy czynnik wystąpił, z dniami, gdy nie wystąpił**; raport Factor Effect pokazuje **procentową zmianę** wyniku skorelowaną z czynnikiem, sortowalną „Best/Worst” — [Bearable: The Factor Effect Report](https://bearable.app/support/howto/the-factor-effect-report/); [Bearable: How to find correlations](https://bearable.app/support/howto/how-to-find-correlations/)
- Gdy energia jest logowana kilka razy dziennie, Bearable ją **uśrednia** (do dnia) — [Bearable: How to find correlations](https://bearable.app/support/howto/how-to-find-correlations/) (wg fragmentu wyszukiwarki)
- Czas w ciągu dnia: **Time Periods PRE, AM, MID, PM** pozwalają porównać czynnik z rana z objawami później tego samego dnia — „najlepsza opcja, jeśli głównym celem są korelacje tego samego dnia” — [Bearable: Log when a Factor happened](https://bearable.app/support/howto/log-when-a-factor-happened/)
- Bearable przyznaje kompromis: pory dnia **poprawiają wiarygodność korelacji tego samego dnia**, a korelacje **następnego dnia mogą być bardziej wiarygodne bez nich** — [Bearable: My correlations are wrong / don't make sense](https://bearable.app/support/troubleshooting/my-correlations-are-wrong-dont-make-sense/)
- Nie znalazłem w źródłach, czy Bearable używa jakiegokolwiek testu istotności ani jak radzi sobie z czynnikami zakłócającymi (poza ostrzeżeniami tekstowymi).

**Daylio**
- Flagowa statystyka „**Influence on Mood**” (Wpływ na nastrój) porównuje wpisy **z aktywnością i bez niej** w trzech wariantach czasu: **Same Day** (cały dzień z vs bez), **Next Day** (dzień z aktywnością vs następny dzień bez niej — przykład: alkohol, fajny dziś, gorzej jutro) oraz **Previous Day** (jak różni się dzień przed aktywnością) — [Daylio FAQ: Activity and Mood Statistics](https://daylio.net/faq/docs/daylio-faq/about/activity-and-mood-statistics/); [Daylio FAQ: Influence on Mood Statistic](https://faq.daylio.net/article/93-influence-on-mood-statistic)
- Inne statystyki: Mood Count, **Related Activities / „Often Together”** (najczęstsze aktywności przy wybranym nastroju), wykresy według dnia tygodnia — [Daylio FAQ: Activity and Mood Statistics](https://daylio.net/faq/docs/daylio-faq/about/activity-and-mood-statistics/); [Medium: Using Daylio as a life journal](https://medium.com/@helpfuldad/heres-how-i-m-using-the-daylio-app-to-ensure-my-life-is-in-balance-i-m-on-372-days-and-counting-336b960a34ee)
- Influence on Mood jest funkcją Premium (wg recenzji) — [Daylio FAQ](https://daylio.net/faq/docs/daylio-faq/about/activity-and-mood-statistics/) (fragment z podsumowania wyszukiwarki, źródło recenzji niepewne)
- Nastrój w skali 5-stopniowej; dokładny wzór średniej / procentu nie jest opisany w znalezionych źródłach — [Wikipedia: Daylio](https://en.wikipedia.org/wiki/Daylio)

**Whoop (Journal → Insights / Impacts)**
- Dziennik to pytania tak/nie o zachowania; procent przy zachowaniu to **„szacunek izolowanego wkładu zachowania w recovery, przy uwzględnieniu innych czynników”** (czyli coś w rodzaju modelu wielu zmiennych, nie prosta różnica średnich); każde zachowanie trafia do koszyka: **istotny pozytywny/negatywny wpływ, pozytywny/negatywny, pomijalny pozytywny/negatywny** — [Whoop: Monthly Performance Assessment enhanced recovery analysis](https://whoop.com/eu/en/thelocker/monthly-performance-assessment-now-features-enhanced-recovery-analysis)
- Wynik to recovery **następnego ranka** (dziennik wypełniany o poprzednim dniu) — [Whoop: A new way to see insights on which behaviors affect your recovery](https://whoop.com/thelocker/a-new-way-to-see-insights-on-which-behaviors-affect-your-recovery) (fragment; dokładny opis lagu nie był widoczny)
- Gdy brak odpowiedzi „nie”, Whoop „szacuje wpływ na podstawie dodatkowych informacji z logów” (odpowiedź pracownika na forum) — [Whoop Community: Issues with insights impacts accuracy](https://community.whoop.com/t/issues-with-insights-impacts-accuracy/929)
- Insights odświeżane codziennie — [Whoop: A new way to see insights…](https://whoop.com/thelocker/a-new-way-to-see-insights-on-which-behaviors-affect-your-recovery)

**Visible (pacing przy chorobach przewlekłych)**
- Nie liczy korelacji „czynnik → wynik”; liczy **budżet energii** (PacePoints z czasu w strefach tętna) i **Morning Stability Score 1–5** z tętna spoczynkowego, HRV, samooceny snu (poranny check-in) i objawów (wieczorny check-in), względem osobistej normy z **do 90 dni** wstecz — [Visible help: PacePoints and PaceSetter](https://help.makevisible.com/en/articles/9562114-pacepoints-and-pacesetter); [Visible help: Stability Score](https://help.makevisible.com/en/articles/10125371-stability-score)
- **PaceSetter** pokazuje, ile punktów „powinieneś” zużyć do tej pory, gdyby budżet rozłożyć równo na dzień — wzorzec **skumulowanej krzywej w ciągu dnia** względem linii odniesienia — [Visible help: PacePoints and PaceSetter](https://help.makevisible.com/en/articles/9562114-pacepoints-and-pacesetter)

**Guava, Oura, How We Feel, Apple, Gyroscope, Welltory, Nomie**
- Guava: pokazuje korelacje między kategoriami, „nie koniecznie przyczynę i skutek”; liczba korelacji zależy od ilości i czasu logowania — [Guava FAQ](https://guavahealth.com/is-guava-right-for-me-faq). Wpis inżyniera po 6 miesiącach: **51 korelacji**, część uznana za przypadkowe — [Guava: What I found crunching six months of health data](https://guavahealth.com/article/what-i-found-crunching-six-months-health-data)
- Oura: tagi **nie zmieniają wyników**; użytkownik sam porównuje je z biometrią na wykresach Trends; Oura podpowiada „smart tags” w dni z nietypowo wysokim/niskim Sleep Score — [Oura Support: Using Tags](https://support.ouraring.com/hc/en-us/articles/360038676993-Using-Tags)
- How We Feel: tygodniowe podsumowanie AI „łączy kropki” między check-inami; dzienne dane o wodzie, kofeinie, alkoholu do zestawienia z emocjami — [App Store: How We Feel](https://apps.apple.com/us/app/-/id1562706384)
- Apple Health „State of Mind”: można logować emocję chwilową lub nastrój dnia i oglądać historię obok danych zdrowotnych; nie znalazłem dokumentacji listy „czynników powiązanych” — [Wikipedia: Mindfulness (Apple)](https://en.wikipedia.org/wiki/Mindfulness_(Apple))
- Welltory: własny „baseline” ustala się po tygodniu–dwóch porannych pomiarów — [Welltory: Is Welltory accurate?](https://welltory.com/blog/is-welltory-accurate)
- Gyroscope, Nomie: brak źródeł o metodzie korelacji (patrz Gaps).

### Inferences
- Dla naszych danych naturalny wybór to wzorzec Bearable/Daylio: **„dni (albo okna) ze zdarzeniem vs bez” + różnica średniej energii**, bo dopamina i stresory to zdarzenia/kategorie, a nie ciągła liczba. Korelacja liczbowa (Exist) pasuje tylko do par liczba×liczba (np. suma intensywności stresorów × średnia energia).
- Trzy warianty czasu z Daylio (ten sam dzień / następny / poprzedni) to tani i zrozumiały sposób na „lag”; wariant „poprzedni dzień” chroni przed odwrotną przyczynowością (np. niska energia → więcej taniej dopaminy, a nie odwrotnie).
- Intraday (energia kilka razy dziennie, zdarzenia z godziną) — tylko Bearable robi to w ograniczonej formie (4 pory dnia) i sam przyznaje, że to pogarsza część analiz. Wzorzec Visible (skumulowana krzywa vs linia odniesienia) jest bliższy „osi czasu” z SZOP niż którakolwiek aplikacja korelacyjna.

### Gaps
- Exist: czy to Pearson czy Spearman, jak dokładnie liczony jest `percentage` i co oznacza `offset` (prawdopodobnie przesunięcie w dniach — niepotwierdzone).
- Bearable: formuła procentu Factor Effect (względem średniej? mediany?) i czy jest jakikolwiek test istotności.
- Daylio: progi poziomów pewności Low/Medium/High.
- Whoop: model statystyczny (regresja?) i lista „innych czynników” — strony whoop.com nie były dostępne do pełnego odczytu.

## 2. Progi minimalnych danych i etykiety pewności

### Takeaway
Progi są niskie i liczone w **dniach z / bez**: Bearable 3+3 (zaleca 7+7, a nawet 14 dni z czynnikiem), Whoop 5 „tak” + 5 „nie” w 90 dni, Visible 4 dni do budżetu. Pewność pokazuje się słownie (Daylio: Low/Medium/High; Whoop: significant / regular / negligible) albo gwiazdkami z p-value (Exist 1–5). Kluczowy wzorzec: **siła i pewność to dwie osobne osie**.

### Cited Findings
- Bearable: czynnik pojawia się w raporcie po **3 wpisach z czynnikiem i 3 bez**; wczesne wyniki są słabsze — [Bearable: The Factor Effect Report](https://bearable.app/support/howto/the-factor-effect-report/)
- Bearable zaleca **co najmniej 7 dni z i 7 dni bez** pojedynczego czynnika dla wiarygodniejszych wyników — [Bearable: How to use Bearable to discover what's improving and worsening your health](https://bearable.app/support/howto/how-to-use-bearable-to-discover-whats-improving-and-worsening-your-health/); inny poradnik: **14 dni z czynnikiem** przed wnioskami — [Bearable: My correlations are wrong / don't make sense](https://bearable.app/support/troubleshooting/my-correlations-are-wrong-dont-make-sense/) (wg fragmentu)
- Bearable: dla dokładnych korelacji trzeba **codziennie** logować przynajmniej jedną z ocen: nastrój, objawy, sen, energia — [Bearable: How to find correlations](https://bearable.app/support/howto/how-to-find-correlations/)
- Whoop: analiza w zakładce Impacts po **co najmniej 5 odpowiedziach „tak” i 5 „nie”** dla zachowania **w ciągu 90 dni** — [Whoop: A new way to see insights…](https://whoop.com/thelocker/a-new-way-to-see-insights-on-which-behaviors-affect-your-recovery) (wg podsumowania wyszukiwarki)
- Whoop: koszyki **Significant positive/negative, positive/negative, negligible positive/negative** — [Whoop: Monthly Performance Assessment…](https://whoop.com/eu/en/thelocker/monthly-performance-assessment-now-features-enhanced-recovery-analysis)
- Exist: **gwiazdki 1–5 z p-value**, 5 = p wyraźnie < 0,05; siła w procentach; „możesz mieć bardzo silną zależność z bardzo niską pewnością, jeśli mamy mało danych”; z czasem korelacja może osłabnąć albo zostać taka sama z wyższą pewnością — [Exist KB: What are correlations?](https://kb.exist.io/article/37-what-are-correlations); [Exist developers: Correlations](https://developer.exist.io/reference/correlations/)
- Daylio: poziomy pewności **Low / Medium / High**; „niska pewność może opisywać trend, ale nie bierz jej dosłownie”; wysoka wymaga bogatych danych dających istotne wyniki — [Daylio FAQ: Activity and Mood Statistics](https://daylio.net/faq/docs/daylio-faq/about/activity-and-mood-statistics/)
- Visible: budżet PacePoints ustawia się po **4 dniach** danych; norma do Stability Score z **do 90 dni**; funkcja oznaczona jako **beta** — [Visible help: PacePoints and PaceSetter](https://help.makevisible.com/en/articles/9562114-pacepoints-and-pacesetter); [Visible blog: Introducing the Morning Stability Score](https://www.makevisible.com/blog/introducing-the-morning-stability-score)
- Guava: brak konkretnego progu — „im więcej danych w różnych kategoriach, tym większa szansa na istotne korelacje” — [Guava FAQ](https://guavahealth.com/is-guava-right-for-me-faq)

### Inferences
- Rozsądny próg dla nas: **pokazać wynik od ~5 dni z i 5 bez** (jak Whoop), z etykietą „za mało danych / wstępnie” poniżej 7+7 i „wyraźniej” powyżej 14+14. Liczyć dni z i bez obok wyniku (przejrzystość zamiast gwiazdek z p-value, które bez wyjaśnienia są nieczytelne).
- Osobno pokazywać **wielkość różnicy** i **ile danych za nią stoi** — wzorzec Exist (siła vs pewność) dobrze pasuje do ADHD-owego „czy to coś znaczy?”.

### Gaps
- Daylio i Exist nie podają (w znalezionych fragmentach) liczbowych progów dni dla poziomów pewności.
- Nie wiadomo, czy któraś aplikacja koryguje wielokrotne porównania (dziesiątki czynników × kilka wyników) — żadne źródło o tym nie wspomina.

## 3. Wzorce UI: wybór dwóch zmiennych, porównanie na osi czasu, sformułowania wniosków, wykresy

### Takeaway
Typowe są trzy widoki: (1) **lista rankingowa** czynników z procentem i kierunkiem (Bearable Factor Effect, Whoop Impacts, Daylio Influence on Mood), (2) **wykres porównawczy dwóch serii w czasie** wybieranych ręcznie (Bearable Comparison Graph, Oura Trends z tagami, Exist correlation picker), (3) **zdanie w drugiej osobie** generowane z szablonu (Exist `second_person`). Wnioski zawsze idą w parze z formułą „korelacja to nie przyczyna”.

### Cited Findings
- Bearable: darmowy **Comparison Graph** na zakładce Insights (po obróceniu telefonu poziomo) — ręczne nałożenie serii na oś czasu; Premium: automatyczne raporty Factor Effect (procentowy efekt czynnika na nastrój, objawy, sen) i wykres **Favourite Correlations** (jeden czynnik vs kilka wyników) — [Bearable: How to find correlations](https://bearable.app/support/howto/how-to-find-correlations/); [Bearable: Visualise your health data in many forms](https://bearable.app/support/tips/visualise-your-health-data-in-many-forms/)
- Bearable: im bardziej szczegółowy czynnik (konkretne jedzenie zamiast „dieta”), tym bardziej konkretne korelacje — [Bearable: What are Factors?](https://bearable.app/support/tips/what-are-factors/)
- Exist: wybór pary w **Correlation picker** (aplikacja iOS) i udostępnianie korelacji — [Exist blog: New in Exist for iOS: Correlation picker and sharing](https://exist.io/blog/new-ios-correlations/)
- Exist generuje **proste zdania po angielsku dla każdej możliwej kombinacji atrybutów** (pole `second_person`) — [Exist developers: Correlations](https://developer.exist.io/reference/correlations/)
- Exist ostrzega w treści: „Korelacja to nie przyczynowość. Pod zależnością może kryć się wiele ukrytych czynników” — [Exist KB: What are correlations?](https://kb.exist.io/article/37-what-are-correlations)
- Daylio: procenty Same Day / Next Day / Previous Day przy aktywności + etykieta pewności; „Often Together” — wybierasz nastrój, widzisz najczęstsze aktywności; wykres średniego nastroju dziennego, najlepsze i najgorsze dni — [Daylio FAQ](https://daylio.net/faq/docs/daylio-faq/about/activity-and-mood-statistics/); [valthinks: Mood trackers](https://valthinks.substack.com/p/mood-tracking)
- Whoop: zakładka Impacts — lista zachowań z punktami procentowymi wpływu na recovery i koszykiem siły — [Whoop: Monthly Performance Assessment…](https://whoop.com/eu/en/thelocker/monthly-performance-assessment-now-features-enhanced-recovery-analysis)
- Oura: tagi widoczne na wykresach Trends razem z biometrią; użytkownik sam ocenia związek — [Oura Support: Using Tags](https://support.ouraring.com/hc/en-us/articles/360038676993-Using-Tags)
- Visible: Stability Score 1–5 rano + budżet + **PaceSetter** (linia „gdzie powinieneś być teraz”) na stronie Today — [Visible help: PacePoints and PaceSetter](https://help.makevisible.com/en/articles/9562114-pacepoints-and-pacesetter); [Visible blog: Introducing updated Today page](https://www.makevisible.com/blog/introducing-updated-today-page)
- Visible zastrzega: Stability Score „to nie wynik dobrostanu — odzwierciedla stabilność ciała, nie to, jak się masz czuć” — [Visible help: Stability Score](https://help.makevisible.com/en/articles/10125371-stability-score)
- Apple State of Mind: historia nastroju oglądana w Zdrowiu obok danych fizycznych — [Wikipedia: Mindfulness (Apple)](https://en.wikipedia.org/wiki/Mindfulness_(Apple))

### Inferences
- Dla „studia danych” zgodnego z życzeniem właściciela („odklikać, czego potrzebuję”): **ręczny wybór dwóch serii** (Bearable Comparison Graph / Exist picker) jest ważniejszy niż automatyczna lista „insightów”. Lista rankingowa może być drugim krokiem.
- Szablon zdania wzorem Exist, po polsku i z liczbami: np. „W dni z co najmniej 3 zdarzeniami taniej dopaminy Twoja średnia energia była o 0,8 niższa (12 dni z, 15 bez). To zbieżność, nie dowód przyczyny.”
- Przełącznik „ten sam dzień / następny dzień / dzień wcześniej” (Daylio) jako trzy kafelki obok siebie.

### Gaps
- Nie znalazłem opisu UI Gyroscope ani Nomie (pivot / porównania trackerów) — brak źródeł w wynikach.
- Dokładnych tekstów insightów Bearable i Whoop (pełnych zdań w UI) nie udało się zobaczyć bez dostępu do stron.

## 4. Lekcje i pułapki zgłaszane przez użytkowników i recenzje

### Takeaway
Główne problemy: **czynniki logowane prawie codziennie nie mają grupy porównawczej** (Whoop: 25 „tak”, 0 „nie” u osoby z lekami na ADHD), **zakłócenia i przypadkowe zbieżności** (Guava: precle w dni z lekiem), **samodzielne tagowanie wpływa na wynik** (Daylio), **błędy w danych źródłowych przenoszą się na wszystkie wnioski** (Whoop, How We Feel). Same aplikacje uczą: zbieraj więcej danych, szukaj trzeciej zmiennej, notuj bezużyteczne korelacje zamiast na nie reagować.

### Cited Findings
- Whoop Community: użytkownik na trialu, codziennie bierze **leki na ADHD** i loguje to (**25 „tak”, 0 „nie”**) — skarży się na dokładność Impacts; pracownik odpowiada, że bez „nie” wpływ jest szacowany z innych informacji — [Whoop Community: Issues with insights impacts accuracy](https://community.whoop.com/t/issues-with-insights-impacts-accuracy/929)
- Krytyka wearables: jeśli dane wejściowe (np. tętno z treningu) są złe, „praktycznie każdy insight będzie błędny” — [the5krunner: Is Whoop 5 / MG accurate?](https://the5krunner.com/2025/07/05/is-whoop-5-mg-accurate-a-definitive-answer/) (wg fragmentu)
- Guava: autor zauważył, że w dni z Zyrtekiem częściej jadł precle w czekoladzie — uznał precle za przypadek, nie przyczynę mniejszego swędzenia (przykład zakłócenia); z 51 korelacji część była przypadkowa — [Guava: What I found crunching six months of health data](https://guavahealth.com/article/what-i-found-crunching-six-months-health-data)
- Bearable: **wartości odstające** zniekształcają korelacje; przy dziwnej korelacji zapytaj, czy coś innego ją tłumaczy (**zmienna zakłócająca**); poprawa jakości danych poprawia wiarygodność; bezużyteczne korelacje zapisz w notatkach zamiast na nie reagować — [Bearable: My correlations are wrong / don't make sense](https://bearable.app/support/troubleshooting/my-correlations-are-wrong-dont-make-sense/)
- Daylio (krytyka): użytkownik sam wybiera, który nastrój łączy z którą aktywnością, więc „wpływ aktywności” zależy od sposobu tagowania — „użyteczne dane czy zorganizowane samooszukiwanie?”; autor trzyma aplikację głównie dla wspomnień, nie wniosków — [valthinks: Mood trackers](https://valthinks.substack.com/p/mood-tracking)
- Daylio: widok relacji dawał słaby wgląd, wszystkie dane okienkowane miesiącami — [valthinks: Mood trackers](https://valthinks.substack.com/p/mood-tracking) (wg podsumowania wyszukiwarki; mogło dotyczyć starszej wersji)
- How We Feel: recenzja — drzemka zmienia sen przypisany do wszystkich wcześniejszych check-inów, przez co sekcja wpływu ćwiczeń była błędna (problem przypisania zdarzenia do okna czasu) — [App Store: How We Feel](https://apps.apple.com/us/app/-/id1562706384)
- Opinie ogólne pozytywne: analiza 275 recenzji z Reddita — Daylio i Bearable po 4,7/5; chwalona personalizacja Bearable i wykresy Daylio — [GummySearch: Mood tracker app reviews from Reddit](https://gummysearch.com/tools/best-products/mood-tracker-app/)
- Bearable w sklepie: insighty „nie stanowią porady medycznej” — [App Store: Bearable](https://apps.apple.com/ch/app/bearable-symptom-tracker/id1482581097)

### Inferences
- **Dla ADHD szczególnie groźne**: czynniki „zawsze” (lek, kawa) i „nigdy” dają złudne wyniki — trzeba blokować wynik, gdy dni „bez” jest za mało, i mówić to wprost („Masz tylko 1 dzień bez — nie da się porównać”).
- Odwrotna przyczynowość jest realna w parze energia × tania dopamina (niska energia może *powodować* sięganie po dopaminę). Pokazywanie wariantu „dzień wcześniej” i porównanie w oknach godzinowych (przed/po zdarzeniu) to tania obrona.
- Przy wielu parach do sprawdzenia rośnie liczba przypadkowych „odkryć” (Guava 51 korelacji). Ręczne wybieranie par zamiast automatycznej listy dziesiątek insightów ogranicza ten problem i przeciąża mniej.
- Przypisanie zdarzenia do dnia/okna musi być stabilne (lekcja How We Feel); zdarzenia po północy i sen wymagają jasnej reguły „dnia”.

### Gaps
- Nie znalazłem wątków Reddit (r/QuantifiedSelf, r/ADHD) bezpośrednio krytykujących fałszywe korelacje w Bearable/Exist — wyszukiwarka zwróciła głównie pochwały.
- Brak źródeł o przeciążeniu (overwhelm) liczbą insightów — to nasze wnioskowanie, nie cytat.
