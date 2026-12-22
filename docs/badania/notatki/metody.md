# Metody łączenia nieregularnie mierzonego poziomu (Bateria) ze zdarzeniami punktowymi (Dopamina) w danych samoobserwacji n-of-1 / EMA

Uwaga o źródłach: w tej sesji sieć blokowała pobieranie pełnych tekstów (arxiv.org, pmc.ncbi.nlm.nih.gov, columbia.edu zwracały ENOTFOUND), więc cytaty pochodzą z opisów/streszczeń wyszukiwarki dla wskazanych prac. Wzory oznaczone „(standard)” to klasyczna statystyka, zapisana przeze mnie — są w sekcjach „Inferences”, nie jako cytowane fakty.

## 1. Jak badacze EMA łączą chwilowe stany z późniejszymi zdarzeniami (analiza z opóźnieniem, próbkowanie zdarzeniowe vs sygnałowe)

### Takeaway
Standard w EMA to porównanie stanu tuż przed zdarzeniem (próbkowanie zdarzeniowe — człowiek sam zgłasza zdarzenie) ze stanem w „zwykłych” chwilach (próbkowanie czasowe/losowe), albo model, w którym stan z chwili t przewiduje zdarzenie w oknie po t. Kluczowe empiryczne odkrycie (palenie, Shiffman): stan w chwili zdarzenia prawie nie różni się od losowych chwil, ale dynamika w **kilku godzinach przed** zdarzeniem już tak — więc okno „przed” ma znaczenie, a długość okna trzeba dobrać.

### Cited Findings
- EMA to „powtarzane pomiary w czasie rzeczywistym (lub blisko), w naturalnym środowisku”; momenty mogą być wybierane, bo są zdarzeniami interesującymi (np. użycie substancji), które badany ma sam monitorować i zgłaszać — to podstawa próbkowania zdarzeniowego. Shiffman, Stone, Hufford, „Ecological Momentary Assessment”, Annu Rev Clin Psychol 2008;4:1–32 — [PubMed](https://pubmed.ncbi.nlm.nih.gov/18509902/); [DOI](https://doi.org/10.1146/annurev.clinpsy.3.022806.091415)
- Trull i Ebner-Priemer (2013) wymieniają schematy: zdarzeniowy (inicjowany przez osobę wg instrukcji), interaktywny (wyzwalany sygnałami fizjologicznymi), czasowy, losowy — oraz ich kombinacje. — [Trull & Ebner-Priemer 2013 (PDF)](https://www.ifss.kit.edu/save_ifss-alt_2014-10-17/rd_download/dokumente_ap/2013_Trull_Ebner-Priemer.pdf)
- Dobór schematu zależy od konstruktu; pomiary czasowe pasują do zjawisk częstych, zdarzeniowe — do rzadszych. — [APS Observer](https://www.psychologicalscience.org/observer/environment-assessment-methods); [Eur J Psychotraumatology 2025](https://www.tandfonline.com/doi/10.1080/20008066.2025.2477423)
- Grupa Shiffmana porównywała momenty palenia z momentami niepalenia uzyskanymi z losowych „beepów”; średnia wewnątrzosobnicza korelacja palenia z afektem negatywnym w dwóch badaniach < 0,04, tj. nastrój w chwili palenia prawie nie różnił się od losowych chwil. — [PMC2244586 / pokrewne prace](https://pmc.ncbi.nlm.nih.gov/articles/PMC2244586)
- Shiffman & Waters (2004): pierwszy „lapse” przewidywała dynamika afektu negatywnego w **4 godzinach przed** zdarzeniem, a nie trend w ciągu dni; dla lapse'ów przypisanych stresowi NA w godzinach przed był silnym predyktorem. Późniejsze badanie: krótkotrwałe wzrosty NA przewidywały lapse do 12 h, ale nie 24 h później. — [streszczenia w PMC (wyniki wyszukiwania)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3336035) (cytowane z drugiej ręki; zaleca się sprawdzić oryginał)
- Analizy z opóźnieniem (lagged): stan w jednym pomiarze wiązany z wynikiem w następnym pomiarze (np. 5–12 h później); interpretacja: pierwszeństwo w czasie, nie przyczynowość. — [eLife reviewed preprint 108521](https://elifesciences.org/reviewed-preprints/108521)
- Długość interwału pomiarowego silnie wpływa na wielkość współczynników z opóźnieniem — wybór opóźnienia ma znaczenie. — [PMC6395514](https://pmc.ncbi.nlm.nih.gov/articles/PMC6395514)
- Dla zdarzeń dyskretnych (np. palenie) alternatywą dla regresji z opóźnieniem jest analiza przeżycia/ryzyka (hazard) zdarzeń nawracających. — [Stanford Change Lab](https://thechangelab.stanford.edu/?p=5945)
- Rathbun i Shiffman traktują nastrój/kontekst w EMA palenia jako **częściowo obserwowane** zmienne zależne od czasu w modelu zdarzeń nawracających (rozszerzony algorytm EM Steele'a 1996). Inna praca proponuje ramę próbkowania probabilistycznego dla zmiennych mierzonych w losowych chwilach, ostrzegając, że modelowanie łączne może dawać obciążone estymaty. — [PMC4808622](https://pmc.ncbi.nlm.nih.gov/articles/PMC4808622); [PMC3667965](https://pmc.ncbi.nlm.nih.gov/articles/PMC3667965)
- Case-crossover (Maclure 1991, Am J Epidemiol 133(2):144–53): ekspozycję tuż przed zdarzeniem („okno ryzyka”) porównuje się z ekspozycją tej samej osoby w innych chwilach („okna referencyjne”) — każdy przypadek jest własną kontrolą; najlepiej pasuje do ekspozycji przerywanych, o natychmiastowym i przejściowym działaniu i nagłego wyniku. Referencje: schemat stratyfikowany czasowo lub symetryczny dwukierunkowy (okna przed i po — redukuje obciążenie trendem, o ile zdarzenie nie zmienia ekspozycji). Ograniczenie: zmienne w czasie zakłócenia, trendy. — [Columbia Population Health Methods](https://www.publichealth.columbia.edu/research/population-health-methods/case-crossover-design); [PMC11115970 „A formal causal interpretation of the case-crossover design”](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11115970/); [Annu Rev Public Health 21:193 (PDF)](https://edisciplinas.usp.br/pluginfile.php/5416469/mod_folder/content/0/annurev.publhealth.21.1.193.pdf)

### Inferences
- Dane Baterii są de facto **samoinicjowane w nieregularnych chwilach** (ani czysto losowe, ani czysto zdarzeniowe), a Dopamina jest czysto **zdarzeniowa**. To odpowiada schematowi Shiffmana: „stan przed zdarzeniem” vs „stan w zwykłych chwilach”.
- Ryzyko specyficzne: jeśli użytkownik wpisuje Baterię *z powodu* sygnału dopaminowego (np. tuż po „sięgnąłem”), wpisy Baterii nie są reprezentatywną próbą stanów — trzeba rozdzielić wpisy „blisko zdarzenia” i „daleko od zdarzenia” albo raportować to ostrzeżenie.
- Kierunek: interesuje nas Bateria **przed** zdarzeniem (stan → zdarzenie). Okno „po” służy jako kontrola odwrotnego kierunku (zdarzenie → spadek baterii) i jako referencja dwukierunkowa w case-crossover, ale tylko jeśli zdarzenie nie zmienia baterii — u nas może zmieniać, więc referencje „po” traktować ostrożnie (preferować referencje stratyfikowane czasowo: ta sama pora dnia w innych dniach).
- Proponowane, wykonalne w JS na telefonie okna: 1 h, 3 h, 4 h przed zdarzeniem (4 h — analogia do Shiffman & Waters); ważność odczytu Baterii max ok. 3–4 h (patrz §3).

### Gaps
- Nie udało się pobrać pełnego tekstu Shiffman 2008 — nie potwierdzam, jak dokładnie definiuje „event-contingent” vs „signal-contingent”.
- Nie znalazłem źródła z gotową regułą „jak długo odczyt stanu w EMA pozostaje ważny”; to decyzja projektowa.
- Bolger & Laurenceau „Intensive Longitudinal Methods” (2013) — nie udało się uzyskać treści; nie cytuję.

## 2. Która miara najlepiej odpowiada na „czy sygnały dopaminowe pojawiają się częściej przy niskiej baterii?” i „który czynnik stresowy poprzedza sygnały?” — ze wzorami

### Takeaway
Najlepsza główna miara: **współczynnik częstości (rate ratio)** — zdarzenia na godzinę ekspozycji przy niskiej vs wysokiej baterii, z czasem ekspozycji liczonym tylko tam, gdzie bateria jest „znana”. Uzupełnienia: (a) średnia baterii z okna przed zdarzeniem vs średnia w oknach referencyjnych (case-crossover / peri-event), (b) dla czynników — odsetek zdarzeń poprzedzonych aktywnym czynnikiem vs odsetek czasu z aktywnym czynnikiem. Spearman jest użyteczny dla dziennych agregatów (średnia bateria dnia vs liczba zdarzeń dnia), po centrowaniu wewnątrzosobniczym/trendu.

### Cited Findings
- Przedział dla ilorazu dwóch częstości Poissona metodą warunkową: przy łącznej liczbie zdarzeń t, liczba w grupie 1 ma rozkład Y | X+Y=t ~ Binomial(t, p(θ)), p(θ) = nθ/(nθ+m), gdzie n, m — czas ekspozycji w grupach; przedział uzyskuje się, odwracając dokładny przedział dwumianowy dla p i przeliczając na θ. — [Fay, winieta pakietu rateratio.test (CRAN)](https://packages.oit.ncsu.edu/cran/web/packages/rateratio.test/vignettes/rateratio.test.pdf)
- StatsDirect: przedział „exact (Fisher)” = przedział Clopper-Pearson dla proporcji zamieniony na iloraz częstości; przykład: 30 zdarzeń/54 308,7 osobolat vs 60/51 477,5 → 95% CI 0,295–0,746 (mid-p: 0,302–0,731). — [StatsDirect: Compare Two Crude Rates](https://www.statsdirect.com/help/rates/compare_crude_incidence_rates.htm)
- Alternatywy: MOVER, score, Wald-log (statsmodels `confint_poisson_2indep`); przy rzadkich zdarzeniach przedział dokładny warunkowy jest konserwatywny. — [statsmodels docs](https://www.statsmodels.org/v0.14.4/generated/statsmodels.stats.rates.confint_poisson_2indep.html)
- Spike/stimulus-triggered average: uśrednianie segmentów sygnału wokół zdarzeń (peri-event). — [eNeuro 2022 (PDF)](https://www.eneuro.org/content/early/2022/05/17/ENEURO.0505-21.2022.full.pdf)
- „Shuffle predictor” (z literatury JPSTH): odejmuje się korelogram oczekiwany przy przetasowaniu prób, by zostało „nadmiarowe” powiązanie niewyjaśnione wspólnym wzorcem (np. porą dnia). — [Gerstein, rozdział (PDF)](https://brainworks.biologie.uni-freiburg.de/2021/book%20chapters/Gerstein-ecn-2021.pdf); [bohrium JPSTH](https://www.bohrium.com/en/sciencepedia/feynman/keyword/joint_peri_stimulus_time_histogram)
- Centrowanie wewnątrzosobnicze: zmienną powtarzaną rozdziela się na część stałą (średnia osoby) i odchylenie od średniej w danej chwili; brak tego rozdzielenia może dawać „bezsensowne wyniki”. Podejście zakłada brak trendu zmiennej zależnej od czasu. — Curran & Bauer, Annu Rev Psychol 2011;62:583–619 — [PMC3059070](https://pmc.ncbi.nlm.nih.gov/articles/PMC3059070); [Curran, slajdy CILVR 2010](https://www.cilvr.umd.edu/Conference2010/CILVRposts2010/Curran_post.pdf)

### Inferences (wzory — standard, do implementacji w JS)
**A. Rate ratio (główna miara dla „niska vs wysoka bateria”).**
- Zbuduj oś ekspozycji: każdy odczyt Baterii b_i w chwili t_i „obowiązuje” od t_i do min(t_{i+1}, t_i + H) (LOCF z limitem ważności H, np. 3 h; dodatkowo urywa się na granicy snu/dnia). Czas poza tym = „bateria nieznana”.
- Klasy: niska = przedziały 10 i 30, wysoka = 70 i 90 (50 — osobno lub pominięta). Wynik też dla 5 przedziałów osobno (λ_k).
- E_L, E_H = suma godzin ekspozycji w klasach; X_L, X_H = liczba zdarzeń, których czas wpada w okno ekspozycji danej klasy (zdarzenia w czasie „nieznanym” — liczone osobno, nie gubione).
- λ_L = X_L / E_L, λ_H = X_H / E_H (zdarzeń/godz.), RR = λ_L / λ_H.
- CI: (1) Wald na logu: ln RR ± 1,96·√(1/X_L + 1/X_H) (gdy X ≥ ~5 w obu); (2) dokładny warunkowy: t = X_L+X_H, p̂ = X_L/t, przedział Clopper-Pearsona [p_lo, p_hi] (lub prościej Wilson), potem θ = p/(1−p) · E_H/E_L. Wilson wystarczy w JS bez funkcji beta.
- Test: przy H0 (RR=1) X_L ~ Binomial(t, E_L/(E_L+E_H)) — dokładna p-wartość dwumianowa, łatwa w JS (pętla).
- Wersja „na typ”: osobne RR dla „sięgnąłem”, „prawie”, „odparłem”. Ciekawa miara pochodna: **odsetek oparć** = odparłem/(wszystkie) w niskiej vs wysokiej baterii z przedziałem Wilsona.

**B. Peri-event / case-crossover (czy bateria przed zdarzeniem jest niższa niż zwykle).**
- Dla zdarzenia w chwili τ: B_przed(τ) = ostatni odczyt w [τ−W, τ) (W = 1/3/4 h); jeśli brak — zdarzenie wypada z tej analizy (liczyć ile).
- Referencja dla tego samego zdarzenia: odczyty o tej samej porze (±W) w innych dniach (time-stratified, np. te same dni tygodnia w miesiącu) → B_ref(τ) = średnia.
- Δ = średnia_zdarzeń[B_przed − B_ref]; CI bootstrap po dniach (§4). Δ<0 → przed zdarzeniami bateria niższa niż zwykle o tej porze. To kontroluje porę dnia (krytyczne, bo bateria spada w ciągu dnia, a zdarzenia mogą skupiać się wieczorem).
- Krzywa peri-event (event-triggered average): średnia (po centrowaniu: b − średnia osoby o tej godzinie) w koszykach −6…+6 h co 1 h wokół zdarzeń + pas z przetasowań (§4) — pokazuje „kiedy” pojawia się sygnał. Dobrze pasuje do skumulowanej osi czasu.

**C. Który czynnik poprzedza sygnały.**
- Dla czynnika f (Stres, Zmęczenie, Oczekiwania, Przebodźcowanie) zdefiniuj „aktywny” = natężenie ≥ 3 (lub ≥ 1). Wtedy na tej samej osi ekspozycji: RR_f = (zdarzenia przy f aktywnym / godz. f aktywnego) / (zdarzenia przy f nieaktywnym / godz.). To ta sama maszyneria co A.
- Równoważnie (czytelnie dla człowieka): „X% sygnałów wydarzyło się, gdy Przebodźcowanie było aktywne, choć było aktywne tylko przez Y% znanego czasu” — X vs Y z przedziałem Wilsona dla X. Iloraz (X/Y) ≈ RR przy małych odsetkach.
- Ranking czynników po ln RR z CI; przy 4 czynnikach i wielu typach zdarzeń ryzyko przypadkowych „zwycięzców” — pokazywać CI, nie same rangi; ewentualnie poprawka Holma.
- Czynniki są skorelowane z niską baterią — RR_f warto liczyć też **w obrębie** klasy niskiej baterii (stratyfikacja; Mantel-Haenszel dla częstości: RR_MH = Σ_s(X_1s·E_0s/E_s) / Σ_s(X_0s·E_1s/E_s)), żeby odróżnić „czynnik” od „po prostu niskiej baterii”.

**D. Spearman / korelacje.**
- Na poziomie dnia: ρ_S między średnią (lub min.) baterią dnia a liczbą zdarzeń dnia (lub zdarzeniami/godz. znanej ekspozycji). Rangi z ex aequo: rangi średnie, potem Pearson na rangach. Przy ~30–90 dniach CI bootstrap po dniach.
- Na poziomie odczytu (lag): dla każdego odczytu b_i — liczba zdarzeń w (t_i, t_i + L], L = 1–3 h, podzielona przez długość okna; ρ_S(b_i, częstość_i). Bateria ma tylko 5 poziomów → dużo ex aequo; Kendall τ_b lub porównanie częstości w 5 poziomach (A) jest bardziej czytelne.
- Centrowanie: b_ic = b_i − średnia_baterii(dla tej godziny dnia) albo b_i − średnia tego dnia; usuwa wspólny rytm dobowy i trend tygodni.
- Lagowana korelacja krzyżowa: zbinuj czas na koszyki 1 h (bateria: LOCF z limitem H, NaN gdy nieznana; zdarzenia: liczba). C(k) = korelacja(b_t, z_{t+k}) dla k = −6…+6 po parach bez NaN. Wartości z pasem z przesunięć cyklicznych (§4). Odczyt: szczyt przy k>0 → bateria wyprzedza zdarzenia.

### Gaps
- Nie znalazłem prac EMA, które dla dokładnie tego typu danych (poziom 5-stopniowy + zdarzenia bez wartości) rekomendują konkretny próg ważności odczytu; H i W są wyborem projektowym do pokazania jako ustawienie.
- Nie znalazłem źródła porównującego moc RR vs case-crossover vs Spearman przy n≈100–500 zdarzeń w n-of-1.

## 3. Problem ekspozycji/mianownika (zdarzenia przy nieznanej baterii; jak długo odczyt jest „ważny”)

### Takeaway
Liczenie samych zdarzeń wg ostatniej znanej baterii bez mianownika czasu jest mylące: jeśli niska bateria trwa dłużej (np. wieczorami), zdarzeń będzie tam więcej nawet bez związku. Trzeba liczyć **częstość na godzinę ekspozycji** i jawnie obsłużyć czas „nieznany” (odczyt przeterminowany, sen, dni bez wpisów).

### Cited Findings
- Iloraz częstości wymaga czasu ekspozycji (osobo-czasu) w mianowniku obu grup (n, m w p(θ)). — [Fay, rateratio.test](https://anorien.csc.warwick.ac.uk/CRAN/web/packages/rateratio.test/vignettes/rateratio.test.pdf); [Hanley, „Intensities” (PDF)](https://jhanley.biostat.mcgill.ca/bios601/2-Intensities-2012.pdf)
- W EMA zmienne stanu są „częściowo obserwowane” między pomiarami; prace Rathbuna i Shiffmana modelują je jawnie zamiast zakładać znajomość w każdej chwili, a modelowanie łączne może być obciążone, gdy stan zmienia się w sposób słabo uchwycony modelem. — [PMC4808622](https://pmc.ncbi.nlm.nih.gov/articles/PMC4808622); [PMC3667965](https://pmc.ncbi.nlm.nih.gov/articles/PMC3667965)
- Wpływ stanu na zdarzenie ma ograniczony horyzont (NA → lapse do 12 h, nie 24 h; dynamika 4 h przed lapse) — co uzasadnia skończony czas ważności odczytu. — [PMC3336035 i pokrewne](https://pmc.ncbi.nlm.nih.gov/articles/PMC3336035)
- Case-crossover zakłada brak trendów ekspozycji w czasie; schemat stratyfikowany czasowo ogranicza obciążenie trendem. — [PMC11115970](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11115970/)

### Inferences
- Reguły osi ekspozycji (do ustawień, z sensownymi domyślnymi):
  1. **LOCF z limitem H** (domyślnie 3 h; do wyboru 1/2/3/4/6 h). Po H — „nieznane”.
  2. **Nie przenosić przez noc/granicę dnia** (pierwszy odczyt dnia nie obowiązuje wstecz; ostatni wieczorny nie obowiązuje do rana).
  3. Opcjonalnie interpolacja liniowa między odczytami bliższymi niż 2H — tylko do rysowania; do klasyfikacji niska/wysoka lepszy LOCF (nie wymyśla stanów pośrednich, a 5 koszyków jest porządkowych). Alternatywa: „najbliższy odczyt w obie strony w ±H/2” — ale zagląda w przyszłość, co przy pytaniu „czy stan poprzedza zdarzenie” jest niepożądane.
- Zawsze raportować: łączny czas znany vs nieznany, liczba zdarzeń w czasie nieznanym, i ostrzeżenie, gdy > ~30% zdarzeń jest „nieznanych” (wyniki mogą być stronnicze, jeśli człowiek częściej wpisuje Baterię w dobrych chwilach).
- Efekt „pora dnia”: zarówno bateria, jak i zdarzenia mają rytm dobowy → surowy RR może być pomyłką. Rozwiązanie: stratyfikacja po porze (np. 4 bloki: rano/południe/popołudnie/wieczór) i RR_MH, albo referencje stratyfikowane czasowo w case-crossover, albo nakładka 24 h (dni nałożone na zegar: średnia bateria i częstość zdarzeń na godzinę doby) jako wykres kontekstowy.
- Odwrotna przyczynowość: zdarzenie może skłaniać do wpisu baterii (lub obniżać ją). Wykluczyć z ekspozycji „przed” odczyty wpisane w ciągu np. 10 min **po** zdarzeniu, albo pokazać analizę wrażliwości bez nich.
- Przy pustych klasach (E bardzo małe, np. < 2 h) nie pokazywać RR — „za mało danych”, licznik godzin do progu.

### Gaps
- Brak źródła empirycznego dla optymalnego H w samoobserwacji energii; trzeba pokazać jako ustawienie i analizę wrażliwości (wynik dla kilku H).

## 4. Proste modele zerowe (permutacje / przesunięcia cykliczne) i niepewność wykonalna w JS

### Takeaway
Dane n-of-1 są autokorelowane, więc klasyczne testy (t, Pearson z p z tablic) zawyżają istotność. Wykonalne w JS: (1) **przesunięcie cykliczne** zdarzeń względem osi baterii (zachowuje autokorelację obu serii) — ale najlepiej w całych dniach, żeby zachować porę dnia; (2) **permutacja dni** (zdarzenia dnia d sparowane z baterią dnia π(d)); (3) **bootstrap po dniach** (bloki = dni) dla CI; (4) Wilson / dokładny dwumian / Poisson dla pojedynczych proporcji i częstości.

### Cited Findings
- Shift test (Harris): porównuje powiązanie przy przesunięciu 0 z zestawem przesunięć jednej serii; przy niezależności i stacjonarności rozkład nie zależy od przesunięcia i test jest konserwatywny; autokorelacja bywa źródłem fałszywych odrzuceń przy naiwnych testach. — [Harris, „A Shift Test for Independence in Generic Time Series”, arXiv 2012.06862](https://pdf.arxiv.org/pdf/2012.06862) (ekstrakcja PDF częściowo nieczytelna — szczegóły ograniczeń zweryfikować w oryginale)
- Losowe przesunięcia cykliczne jako surogaty dla danych autokorelowanych (to samo przesunięcie dla wszystkich zmiennych danej osoby); zachowują widmo/autokorelację, ale przy silnej autokorelacji i krótkich nagraniach jest mało rozróżnialnych przesunięć. — [arXiv 1801.08881](https://arxiv.org/pdf/1801.08881); [arXiv 2608.10887](https://arxiv.org/pdf/2608.10887)
- Przy wspólnym trendzie przesunięcia cykliczne nie kontrolowały fałszywych alarmów; pomogło ograniczenie nulla do bloków czasu. — [arXiv 2604.23716](https://arxiv.org/pdf/2604.23716)
- Neuro: trial shuffling = test permutacyjny; jednorodny „dithering” bywa złym surogatem przy binowaniu; „trial shifting” najodporniejszy z porównanych. Interval jitter wynika z dokładnego testu; spike-centered jitter może „halucynować” strukturę. — [arXiv 1802.06164](https://arxiv.org/pdf/1802.06164); [ar5iv 1111.4296](https://ar5iv.arxiv.org/html/1111.4296)
- N-of-1: dane często mają korelację szeregową, a większość badań jej nie uwzględnia; testy bootstrap miały lepszy błąd I rodzaju niż testy Walda przy autokorelacji. — [Lin i in. 2016, PMC5082548](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5082548/); [arXiv 1904.01622](https://arxiv.org/pdf/1904.01622)
- Wilson (odwrócenie testu score) daje pokrycie bliskie nominalnemu nawet dla bardzo małych n; Wald ma za małe pokrycie; Agresti-Coull (+2 sukcesy, +2 porażki) przybliża Wilsona. — [Agresti & Coull 1998 (PDF)](https://math.unm.edu/~james/Agresti1998.pdf); [arXiv 2508.10223](https://arxiv.org/html/2508.10223v1)

### Inferences (algorytmy do JS)
- **Wilson** (standard): dla x sukcesów z n, z=1,96: p̂=x/n; środek = (p̂ + z²/2n)/(1+z²/n); połowa = z·√(p̂(1−p̂)/n + z²/4n²)/(1+z²/n).
- **CI dla częstości Poissona** (standard, bez funkcji specjalnych): Byar/Wilson-Hilferty: dolna = x·(1 − 1/(9x) − z/(3√x))³ / E; górna = (x+1)·(1 − 1/(9(x+1)) + z/(3√(x+1)))³ / E. Dla x=0: górna ≈ 3,69/E (95%, dokładnie −ln(0,025)=3,689).
- **Bootstrap po dniach** (standard): B=1000–2000 razy losuj z powtórzeniami D dni z D; licz statystykę (RR, Δ, ρ) na złączonych dniach; CI = percentyle 2,5 i 97,5. Dzień jako blok zachowuje autokorelację wewnątrz dnia. Na telefonie 1000 × (kilkaset zdarzeń) to ułamek sekundy.
- **Permutacja dni (null)**: przypisz zdarzeniom dnia d oś baterii dnia π(d) (π losowa permutacja; najlepiej w obrębie tego samego typu dnia, np. robocze/weekend), zachowując godzinę zegarową. To niszczy powiązanie zdarzenie–stan, ale zachowuje rytm dobowy obu serii — więc kontroluje porę dnia. p = (1 + #{|stat_perm| ≥ |stat_obs|})/(1 + B).
- **Przesunięcie cykliczne**: przesuń całą serię zdarzeń o losowe k pełnych dni (k=1…D−1, mod D) — wariant permutacji dni zachowujący też sąsiedztwo dni (trendy tygodniowe). Przy D<20 dni liczba różnych przesunięć < 20 → minimalna osiągalna p ≈ 1/D; wtedy pokazać „za mało dni na test”.
- **Shuffle predictor dla krzywej peri-event**: krzywa obserwowana minus średnia krzywa z permutacji dni = „nadmiar” ponad rytm dobowy; pas 2,5–97,5 percentyla permutacji jako cieniowanie na wykresie.
- Przy wielu porównaniach (4 czynniki × 3 typy × kilka okien) — pokazywać to jawnie; nie wyróżniać pojedynczego p<0,05.
- Komunikat dla użytkownika z ADHD: zamiast p-wartości — „sygnały przy niskiej baterii: 0,8/godz., przy wysokiej: 0,3/godz. (ok. 2,7× częściej; przedział 1,6–4,5×). Taki wynik przy losowym ułożeniu dni zdarza się rzadko (w 1 na 200)”.

### Gaps
- Nie znalazłem źródła dedykowanego block bootstrap w single-case przy zdarzeniach punktowych; „dzień jako blok” to wybór projektowy.
- Nie zweryfikowałem w oryginale dokładnych granic konserwatywności testu Harrisa (pełny tekst niedostępny w tej sesji).
- Wzór Byara i Wilson-Hilferty podaję z wiedzy ogólnej (standard), bez pobranego źródła w tej sesji.
