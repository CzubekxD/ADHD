# Pułapki korelacji w danych samoobserwacji i uczciwa komunikacja wyników

Kontekst: statyczna strona (JS, po polsku) dla osób z ADHD, pokazująca związki między Baterią (0–100, kilka wpisów dziennie), stresorami SZOP (Stres, Zmęczenie, Oczekiwania, Przebodźcowanie, 1–5) i zdarzeniami „taniej dopaminy” ze znacznikiem czasu (sięgnąłem / prawie / oparłem się). Użytkownik nie jest statystykiem; narzędzie nie diagnozuje.

Uwaga o metodzie: w tej sesji pobieranie pełnych tekstów było zablokowane (arxiv.org i pmc.ncbi.nlm.nih.gov nie rozwiązują się w sieci sesji), więc ustalenia opierają się na streszczeniach i fragmentach z wyszukiwarki, nie na przeczytanych w całości artykułach. Szczegóły liczbowe warto sprawdzić w oryginałach.

## (a) Pułapki statystyczne i zabezpieczenia

### Takeaway
Przy kilkudziesięciu–kilkuset wpisach jednej osoby największe ryzyka to: autokorelacja (wpisy z jednego dnia nie są niezależne, więc „efektywne n” jest dużo mniejsze od liczby wpisów), wspólny czynnik pory dnia, brakujące dane zależne od stanu (mniej wpisów przy złym samopoczuciu) i mnogość porównań. Praktyczne zabezpieczenia: pokazywać mało par, ukrywać wyniki poniżej progu danych, porównywać z tłem z przesuniętych (nie przetasowanych losowo) danych, porównywać w obrębie tej samej pory dnia i zawsze pokazywać niepewność.

### Cited Findings

**Typowe błędy samoobserwatorów**
- Analiza 52 wystąpień z Quantified Self Meetup wskazała typowe pułapki: śledzenie zbyt wielu rzeczy, brak śledzenia wyzwalaczy i kontekstu, niewystarczający rygor naukowy — [Choe i in., CHI 2014, „Understanding Quantified-Selfers' Practices…”](https://www.microsoft.com/en-us/research/publication/understanding-quantified-selfers-practices-collecting-exploring-personal-data/); [PDF](https://pubweb.eng.utah.edu/~cs5540/au16/readings/PersonalInformatics-Choe2014.pdf)
- TummyTrials (CHI 2017): zamiast szukać korelacji w danych obserwacyjnych, aplikacja prowadzi osobę z IBS przez zaplanowany eksperyment typu n-of-1 (single-case design); 15 pacjentów, 12-dniowy eksperyment; uczestnicy byli w stanie rzetelnie go przeprowadzić, ale wywiady pokazały napięcie między rygorem naukowym a codziennym życiem (nieplanowane zdarzenia psuły próby) — [Karkar i in., TummyTrials, CHI 2017](https://people.cs.umass.edu/~rkarkar/pubs/conf-chi2017-tummytrials.pdf); [rozprawa Karkara 2020](https://digital.lib.washington.edu/researchworks/items/7e6d66ce-d849-407a-a2d1-470b49de59e9)
- Korelacja to słaby dowód przyczynowości; wybór przedziału czasu do analizy korelacji jest arbitralny, a kierunek przyczynowy jest kwestią interpretacji — [„Causally Linking Health Application Data and Personal Information Management Tools”, arXiv 2023](https://arxiv.org/pdf/2308.08556)
- Health Mashups: długoterminowe korelacje dały użytkownikom wgląd w trendy, których nie dawały wykresy szeregów czasowych producentów; cel projektu — znajdowanie trendów „bez Excela i doktoratu ze statystyki” — [Quantified Self blog o Health Mashups](https://quantifiedself.com/blog/health-mashups-helping-people-find-long-term-trends-between-wellbeing-and-activities-in-their-lives/); [Bentley i in., Pervasive Health 2012](https://eudl.eu/doi/10.4108/icst.pervasivehealth.2012.248698)
- Data Sense: przykład projektu zostawiającego kontrolę interpretacji użytkownikowi bez zakładania wiedzy statystycznej; Jones i Kelly badali, co sprawia, że korelacje z PI wydają się użytkownikom „ciekawe” — [Jones & Kelly, Univ. of Bath](https://researchportal.bath.ac.uk/en/publications/finding-interesting-correlations-in-multi-faceted-personal-inform/)

**Autokorelacja i efektywna wielkość próby**
- Klasyczne testy korelacji zakładają niezależne obserwacje, czego szeregi czasowe zwykle nie spełniają; efektywna wielkość próby (ESS) to liczba niezależnych obserwacji dających porównywalną statystykę; przy silnej autokorelacji ESS jest dużo mniejsza od surowego n — [Medrano i in., arXiv 2401.02387](https://www.arxiv.org/pdf/2401.02387v1); [PMC11752447](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC11752447/)
- W badaniach n-of-1 szeregi jednej osoby zwykle mają korelację seryjną, którą większość badań ignoruje; testy t uwzględniające korelację seryjną wypadały w symulacjach lepiej niż zwykłe testy t — [Tang & Landes 2020, arXiv 1904.01622](https://arxiv.org/abs/1904.01622v2); [PMC6999905](https://pmc.ncbi.nlm.nih.gov/articles/PMC6999905)
- Zależność seryjna może tworzyć pozór trwałej zmiany na wykresach przerwanych szeregów czasowych — [Cambridge core reader](https://www.cambridge.org/core/product/3CBCE08B0BE47B57F6139012060BB97F/core-reader)

**Tło „z przetasowania” — jak robić je dobrze**
- Zwykła permutacja zakłada wymienialność obserwacji, której szeregi czasowe nie spełniają; permutacja blokowa zachowuje lokalną zależność wewnątrz bloków — [Mehta i in., „Independence Testing for Temporal Data”, arXiv 1908.06486](https://arxiv.org/abs/1908.06486)
- Przesunięcie cykliczne jednego szeregu (zamiast pełnego tasowania) zachowuje jego autokorelację, więc rozkład losowych korelacji jest realistyczniejszym tłem; długość bloku powinna odpowiadać czasowi autokorelacji — [dokumentacja IDTxl, „Generation of Surrogate Data”](https://www.github.com/pwollstadt/IDTxl/wiki/Generation-of-Surrogate-Data)

**Wielokrotne porównania**
- Benjamini–Hochberg (1995): kontrola oczekiwanego odsetka fałszywych odkryć (FDR) zamiast prawdopodobieństwa choćby jednego błędu; procedura: posortuj p, znajdź największe k z p(k) ≤ (k/m)·q, odrzuć hipotezy 1…k; dowód zakłada niezależność, Benjamini–Yekutieli (2001) rozszerzyli ją na dodatnią zależność — [Wikipedia: False discovery rate](https://en.wikipedia.org/wiki/False_discovery_rate); [PSU STAT 555](https://online.stat.psu.edu/stat555/node/59/); [Benjamini & Yekutieli 2001](https://projecteuclid.org/journals/annals-of-statistics/volume-29/issue-4/The-control-of-the-false-discovery-rate-in-multiple-testing/10.1214/aos/1013699998.pdf)

**Brakujące dane nie losowo (MNAR)**
- W metaanalizie danych indywidualnych z EMA bólu przewlekłego osoby z wysokim negatywnym nastrojem i wysokim stresem częściej miały niski odsetek wypełnień — [Ono i in. 2019, PMC6379815](https://pmc.ncbi.nlm.nih.gov/articles/PMC6379815)
- Systematyczne różnice w wypełnianiu zależne od sytuacji lub osoby dają dane brakujące nielosowo, co może poważnie zniekształcić wyniki; u starszych dorosłych wypełnienia były niższe wieczorem niż rano — [ten sam przegląd; JMIR 2019](https://jmir.org/2019/2/e11398/PDF)
- Analiza EMA afektu i energii ze smartwatchem wykryła zarówno mechanizm MNAR, jak i MAR — braki trzeba traktować jako informatywne — [Cho i in., JMIR mHealth 2025](https://mhealth.jmir.org/2025/1/e65350)
- Standardowe metody (ML, imputacja wielokrotna) zakładają MAR — [PMC12079076](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12079076/)

**Reaktywność samoobserwacji**
- Przegląd systematyczny RCT (2026): monitorowanie nastroju ogólnie nie zwiększa ani nie zmniejsza objawów w ChAD; w depresji efekt mały i graniczny po 12 miesiącach — [JMIR Mental Health 2026, e84020](https://mental.jmir.org/2026/1/e84020/PDF)
- Reaktywność pomiaru (pomiar zmienia objaw) jest słabo zbadana; protokół RCT MoodMonitor — [PMC5075187](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5075187/)
- W jednym badaniu 43% osób śledzących nastrój codziennie opisało narzędzie jako nieprzyjemne przypominanie o chorobie (źródło popularnonaukowe, słabsze) — [Discover Magazine](https://www.discovermagazine.com/how-helpful-are-self-monitoring-tools-for-mental-health-43278)

### Inferences
- **Pora dnia jako czynnik zakłócający**: jeśli Bateria spada wieczorem, a sięganie po tanią dopaminę też jest częstsze wieczorem, zwykła korelacja „niska Bateria ↔ dopamina” pojawi się nawet bez związku między nimi. Zabezpieczenie: porównywać w obrębie przedziału godzin (np. rano / popołudnie / wieczór) albo względem typowej dla danej godziny wartości tej osoby (odchylenie od własnej średniej dla pory dnia). To wniosek z ogólnej logiki zakłócania, nie z konkretnego źródła.
- **Odwrotna przyczynowość**: sięgnięcie po tanią dopaminę może obniżać Baterię (albo ją chwilowo podnosić), a nie odwrotnie. Na osi czasu pokazywać kolejność („w ciągu 2 h przed zdarzeniem” vs „po zdarzeniu”) osobno, żeby kierunek był widoczny, ale nie wyciągać wniosku przyczynowego.
- **Regresja do średniej**: wpis zrobiony, bo „jest bardzo źle”, zwykle będzie poprzedzał poprawę bez względu na to, co się wydarzyło. Dotyczy szczególnie wpisów wyzwalanych stanem (a nie stałą porą). Nie znalazłem źródła specyficznego dla samoobserwacji — to ogólne zjawisko statystyczne.
- **MNAR w tym narzędziu**: osoba wyczerpana loguje mniej, więc niskie Baterie są niedoreprezentowane, a średnie zawyżone. Zabezpieczenie: pokazywać liczbę wpisów i dni bez wpisów obok wyniku; nie interpolować braków jako „średnio”; dzień bez wpisu ≠ dzień bez zdarzeń dopaminowych.
- **Dane porządkowe (SZOP 1–5)**: traktować jako kategorie / progi (np. „SZOP ≥ 4” vs „≤ 2”), nie liczyć Pearsona na 1–5; dla Baterii 0–100 wpisywanej suwakiem użytkownik i tak zaokrągla — lepiej pokazywać przedziały (np. 0–30 / 31–60 / 61–100).
- **Mnogość porównań**: 4 czynniki SZOP × 3 typy zdarzeń × Bateria × kilka okien czasu to kilkadziesiąt par; przy 20 parach przy progu 5% średnio jedna „wyjdzie” przypadkiem. Dla laika prościej niż BH jest **ograniczyć porównania**: domyślnie pokazywać tylko pary wybrane przez użytkownika (zgodne z „odklikiwaniem” w specyfikacji) i nie budować rankingu „najsilniejszych korelacji”. Jeśli kiedyś będzie automatyczne wyszukiwanie wzorców — wtedy BH.
- **Tło z przesunięcia**: praktyczna, zrozumiała metoda dla statycznej strony: przesuwać zdarzenia dopaminowe o całe dni (np. o 1…N dni, zachowując godzinę) i sprawdzać, jak często „losowe” przesunięcie daje równie silny wzór. Zachowuje to porę dnia i dzień tygodnia, więc jednocześnie neutralizuje zakłócenie przez godzinę. Komunikat: „Taki wzór pojawia się też w X na 20 przesuniętych wersji twoich danych”.
- **Eksperyment zamiast korelacji**: TummyTrials sugeruje, że jeśli użytkownik chce sprawdzić hipotezę („czy po przebodźcowaniu częściej sięgam?”), uczciwsze jest zaproponowanie małego, zaplanowanego testu niż szukanie w danych archiwalnych — ale z elastycznością na życie.

### Gaps
- Nie znalazłem źródła z konkretnymi progami minimalnej liczby obserwacji stosowanymi w aplikacjach PI (np. „pokaż korelację dopiero po 14 dniach”). Propozycja robocza (niepoparta źródłem): ukrywać wynik pary, gdy w którejkolwiek z porównywanych grup jest mniej niż ~10 zdarzeń lub dane obejmują mniej niż ~14 dni z wpisami.
- Nie pobrałem pełnych tekstów Choe 2014, TummyTrials, Ono 2019 ani Tang & Landes — szczegóły (np. dokładne formuły ESS) do sprawdzenia w oryginałach.
- Brak źródła wprost o regresji do średniej w danych z aplikacji samoobserwacji.
- Brak źródła o tym, jak laicy rozumieją „tło z przetasowania” — trzeba przetestować z użytkownikami.

## (b) Prezentacja i sformułowania

### Takeaway
Dla laika najlepiej działają częstości naturalne („w 7 z 10 wieczorów…”) i ikonowe tablice zamiast procentów względnych, pozycja na wspólnej osi zamiast dwóch osi Y, dyskretne przedstawienia niepewności (kropki zamiast „wąsów”) i język opisu współwystępowania, nie przyczyny. Pokazywanie niepewności liczbowo nie obniża istotnie zaufania. Dla ADHD i zdrowia psychicznego: mało naraz, bez oceniania, brak danych to nie porażka.

### Cited Findings

**Częstości naturalne i ryzyko**
- Gigerenzer & Hoffrage (1995): przedstawienie danych w częstościach naturalnych zamiast procentów potroiło odsetek poprawnych wniosków bayesowskich (z 16% do 46%) — [Gigerenzer & Hoffrage 1995, Psychological Review](https://pages.ucsd.edu/~scoulson/203/GG_How_1995.pdf)
- Replikacja na 342 studentach wykazała efekt w bardziej ograniczonym zakresie; mechanizm efektu wciąż jest przedmiotem sporu — [przegląd w PMC4604268](https://pmc.ncbi.nlm.nih.gov/articles/PMC4604268); [Cambridge, „Numeracy, frequency and Bayesian reasoning”](https://cambridge.org/core/services/aop-cambridge-core/content/view/7197DAAA5CC39185A3E4E02FD36A6FD0/S1930297500000681a.pdf/numeracy-frequency-and-bayesian-reasoning.pdf)
- Formaty względne w kontrolowanych badaniach wyolbrzymiają wielkość efektu; zalecane są ryzyka bezwzględne — [Spiegelhalter, Winton Centre / Plus](https://plus.maths.org/issue50/risk); [RealRisk](https://wintoncentre.maths.cam.ac.uk/news/winton-centres-new-tool-helping-reporting-health-statistics-launched-realrisk)
- Przy porównaniach trzymać ten sam mianownik, jasno podawać okres czasu i grupę odniesienia — [Heart 2020, autorzy z Winton Centre](https://heart.bmj.com/content/early/2020/08/11/heartjnl-2020-317593.full.pdf)
- Przykład: leczenie „o 100% lepsze” względnie to 1 mężczyzna na 10 000 bezwzględnie — [BMJ Best Practice](https://bestpractice.bmj.com/info/toolkit/discuss-ebm/the-blind-leading-the-blind-in-the-land-of-risk-communication)

**Tablice ikon**
- Tablice ikon zwiększyły trafność rozumienia ryzyka u osób o niskiej i wysokiej sprawności liczbowej — [Galesic, Garcia-Retamero, Gigerenzer 2009, Health Psychology](https://pure.mpg.de/pubman/item/item_2099767_5/component/file_2562291/MG_Using_2009.pdf)
- Tablice ikon skutecznie eliminowały zaniedbywanie mianownika — [Garcia-Retamero & Galesic 2009, PMC2775772](https://pmc.ncbi.nlm.nih.gov/articles/PMC2775772)
- Przy większych tablicach (1000 zamiast 100 ikon) ryzyko było postrzegane jako poważniejsze — [MPI, Galesic i in.](https://pure.mpg.de/pubman/item/item_2099767_5/component/file_2562291/MG_Using_2009.pdf)

**Pokazywanie niepewności laikom**
- Pięć eksperymentów (5780 osób, w tym pole na BBC News): komunikowanie niepewności powodowało tylko mały spadek zaufania, głównie przy niepewności słownej; liczbowa niepewność praktycznie nie szkodziła — [van der Bles, van der Linden, Freeman, Spiegelhalter, PNAS 2020](https://www.repository.cam.ac.uk/handle/1810/304699); [research.rug.nl](https://research.rug.nl/en/publications/the-effects-of-communicating-uncertainty-on-public-trust-in-facts/)
- Przegląd 2019: komunikowanie niepewności epistemicznej niekoniecznie wpływa negatywnie na odbiorców, efekt różni się między osobami i formatami — [van der Bles i in., Royal Society Open Science 2019, PMC6549952](https://pmc.ncbi.nlm.nih.gov/articles/PMC6549952)
- Rozdział przeglądowy „Uncertainty Visualization” (Padilla, Kay, Hullman): HOPs to losowe wyniki pokazywane w animacji; uczestnicy mogą zastępować informację o niepewności łatwiejszymi danymi (substytucja atrybutu) — [Padilla, Kay, Hullman 2020 (szkic)](https://moodle2.units.it/pluginfile.php/466375/mod_resource/content/0/Uncertainty_Visualization_Padilla_Kay_Hullman_2020.pdf); [slajdy Padilli, KCL](https://www.kcl.ac.uk/informatics/assets/wis-padilla-seminar-slides.pdf)
- Quantile dotplots (dyskretne kropki zamiast gęstości) zmniejszyły wariancję szacunków ok. 1,15× i zwiększyły pewność użytkowników; w kontynuacji (CHI 2018) dawały lepsze decyzje niż brak niepewności — [Kay, Kola, Hullman, Munson, CHI 2016](https://idl.uw.edu/papers/when-ish-is-my-bus); [Fernandes i in. CHI 2018](https://www.hullmanlab.northwestern.edu/paper%20discrete-outcome/2018/01/01/uncertainty-bus.html)

**Typy wykresów**
- Cleveland & McGill (1984): najdokładniej odczytywana jest pozycja na wspólnej skali, potem pozycja na skalach niewyrównanych, długość/kierunek/kąt, pole, objętość, a najgorzej odcień/nasycenie; replikacja Heera i Bostocka w dużej mierze to potwierdziła, choć ranking nie zawsze sprawdza się dla zadań porównania wielu wartości — [Cleveland & McGill 1984](https://vis.pku.edu.cn/course/visclass_f25/material/Graphical_perception.pdf); [Cornell INFO 3312](https://info3312.infosci.cornell.edu/ae/graphical-perception-A.html); [Davis i in., „The Risks of Ranking”](https://arxiv.org/pdf/2212.10533)
- Dwie osie Y: badanie Isenberg i in. (2011) uznało wykresy nakładane za wolniejsze i mniej trafne; jednak krytyka wskazuje, że testowano dwie osie X (dwa zakresy dat), a nie dwie osie Y, więc dowód jest węższy, niż się go cytuje — [Datawrapper](https://www.datawrapper.de/blog/dualaxis); [Uncharted, „Why Two Y Axes”](https://www.uncharted.software/assets/WhyTwoYAxes_Y2Y.pdf)
- Te same dane na dwóch osiach Y dają różne „historie” zależnie od skalowania; można nimi sugerować nieistniejące korelacje — [ONS Digital Blog](https://digitalblog.ons.gov.uk/2019/07/03/dueling-with-axis-the-problems-with-dual-axis-charts); [PolicyViz](https://policyviz.com/2022/10/06/avoiding-the-dual-axis-chart/)

**ADHD i zdrowie psychiczne**
- Samoobserwacja u osób neuroatypowych (autyzm/ADHD) stawia duże wymagania interpretacyjne i emocjonalne; autorzy zalecają uwagę na kontekst i pracę emocjonalną — [Rudberg Selin, Unéus, Knudsen 2026, „Chasing Shadows”](https://arxiv.org/abs/2603.22609)
- Codzienne śledzenie nastroju bywa odbierane jako przypominanie o chorobie; w ChAD jedno badanie wiązało je z gorszymi objawami depresyjnymi — [JMIR Mental Health 2026](https://mental.jmir.org/2026/1/e84020/PDF); [Discover](https://www.discovermagazine.com/how-helpful-are-self-monitoring-tools-for-mental-health-43278)
- Serie („streaki”) zamieniają opuszczony dzień w widoczną porażkę i sprzyjają porzuceniu — opinia praktyka, nie badanie — [wpis blogowy](https://wellnest-5dl.pages.dev/blog/adhd-medication-app-design)

### Inferences — konkretne reguły „rób / nie rób”

**Wykresy**
- RÓB: wyrównane osie czasu jedna pod drugą (small multiples) — Bateria jako linia/kropki, pod nią pasek zdarzeń dopaminowych i SZOP na tej samej osi X godzin. NIE RÓB: Baterii i liczby zdarzeń na jednym wykresie z dwiema osiami Y.
- RÓB: porównanie dwóch grup jako kropki na wspólnej skali (np. średnia Bateria w 2 h przed „sięgnąłem” vs przed „oparłem się”), z kropkami pojedynczych wpisów pod spodem. NIE RÓB: wykresów kołowych, map ciepła jako jedynego nośnika, współczynnika r jako głównej liczby.
- RÓB: niepewność jako kropki/pojedyncze obserwacje (styl quantile dotplot) albo „od–do” zapisane słowami. NIE RÓB: same słupki ze „wąsami” bez wyjaśnienia.
- RÓB: tablica 10 ikon („7 z 10 wieczorów z przebodźcowaniem ≥ 4 skończyło się sięgnięciem”) zamiast procentów. Trzymać ten sam mianownik w porównaniach.

**Język (przykładowe sformułowania po polsku)**
- Zamiast „Stres powoduje sięganie po dopaminę” → „W twoich zapisach sięganie pojawiało się częściej, gdy Stres był wysoki: 6 z 9 razy (przy niskim: 2 z 10).”
- Zamiast „Korelacja r = 0,42” → „Te dwie rzeczy często idą w parze. To nie znaczy, że jedna wywołuje drugą.”
- Pora dnia: „Obie rzeczy zależą od godziny. Porównujemy tylko wieczory z wieczorami.”
- Niepewność: „Danych jest jeszcze mało — wynik może się zmienić.” / „To może być przypadek: podobny wzór widać też w 5 z 20 przemieszanych wersji twoich danych.”
- Stan pusty: „Za mało danych, żeby coś pokazać. Potrzeba jeszcze ok. 4 dni z wpisami.” (z `ile(n, 'dzień', 'dni', 'dni')`). Unikać „Nie uzupełniłeś danych”.
- Braki: „Mniej wpisów w dni z niską Baterią to normalne — wynik może je pomijać.”
- Kierunek: „Najpierw spadła Bateria, potem pojawiło się sięgnięcie — albo odwrotnie. Wykres pokazuje kolejność, nie przyczynę.”
- Zakaz diagnozy: nigdy „uzależnienie”, „problem”, „ryzyko”; zamiast tego „wzór”, „sygnał”, „pojawiało się częściej”.
- Bez oceniania: „oparłem się” nie jest „sukcesem”, a „sięgnąłem” „porażką” w kolorach (unikać czerwony = źle). Neutralne kolory kategorii.

**ADHD/UX**
- Mało naraz: domyślnie jedna para, reszta „odklikiwana” przez użytkownika; bez rankingu „top 10 korelacji”.
- Sygnał jako pytanie do sprawdzenia, nie werdykt: „Chcesz sprawdzić to przez tydzień?” (w duchu TummyTrials).
- Dni bez wpisów pokazywać neutralnie (szare, bez wykrzyknika), bez serii.

### Gaps
- Nie znalazłem badań wprost o tym, jak laicy odczytują korelacje z własnych danych PI (np. czy uznają je za przyczynowe) — Health Mashups i Data Sense tego nie dokumentują w dostępnych streszczeniach.
- Brak badań specyficznych dla ADHD o prezentacji wyników korelacji; zalecenia ADHD są ekstrapolacją z badań nad samoobserwacją w zdrowiu psychicznym i neuroróżnorodności.
- Nie zweryfikowałem dokładnej treści rozdziału Padilla/Kay/Hullman (tylko szkic i streszczenia) ani oryginału Isenberg 2011.
- Brak polskojęzycznych źródeł o komunikacji ryzyka; polskie sformułowania wyżej są propozycjami, nie przetestowanymi tekstami.
