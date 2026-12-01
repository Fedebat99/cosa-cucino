/* InForma: aiuto, domande frequenti e note legali.
   ►► COMPILA QUI i tuoi dati: compaiono in Termini, Privacy e Contatti. ◄◄ */
window.IFDEV={
  nome:'',      /* es. 'Mario Rossi' */
  email:'',     /* es. 'informa.app@gmail.com' */
  citta:''      /* facoltativo, es. 'Milano' */
};
window.IFDOCS_DATE='1 dicembre 2026';

/* Nei testi: {{NOME}}, {{EMAIL}}, {{DATA}} vengono sostituiti dall'app. */
window.IFDOCS={

faq:{t:'Domande frequenti',search:true,items:[
 ['Come funziona l\'app, in breve?','Nella <b>scheda tecnica</b> inserisci età, altezza, peso e stile di vita: l\'app calcola metabolismo, consumo giornaliero e un budget di calorie. Nella <b>Dieta</b> segni quello che mangi, in <b>Allenamenti</b> i passi e gli sport, nei <b>Grafici</b> vedi l\'andamento e quando arriverai al tuo obiettivo.'],
 ['Le calorie sono precise?','Sono stime. Le formule del metabolismo hanno un margine di errore di circa il 10% e i valori degli alimenti sono medie. Per questo, dopo 3 settimane di pesate e diario, l\'app confronta quello che hai mangiato con come è cambiato il peso e corregge le stime sul tuo consumo reale.'],
 ['Come calcola le calorie consumate?','Metabolismo basale, più il movimento della giornata (dai passi, se li segni, altrimenti dal livello di attività della scheda), più gli allenamenti. Degli allenamenti conta solo le calorie in più rispetto allo stare fermi, così niente viene contato due volte. I dettagli sono in Aiuto → Come calcolo i tuoi numeri.'],
 ['Perché segnare i passi?','Perché sono il modo più preciso di misurare quanto ti muovi fuori dagli allenamenti. Nei giorni in cui li segni, l\'app li usa al posto del livello di attività scelto nella scheda.'],
 ['Cos\'è il piano del nutrizionista?','Se hai una dieta preparata da un nutrizionista, puoi caricarla con una foto, un PDF o il testo. L\'AI la legge e la trasforma in un piano: le quantità restano quelle, e per ogni alimento ti propone alternative equivalenti per variare. Con un tocco segni un pasto nel diario.'],
 ['Perché serve una chiave Gemini? Costa qualcosa?','La stima dei pasti scritti a parole e la lettura del piano del nutrizionista le fa Google Gemini, che chiede una chiave personale. La crei su aistudio.google.com/apikey. Google offre un uso gratuito con dei limiti; condizioni, limiti ed eventuali costi li decide Google. L\'app non ti fa pagare nulla e tutto il resto funziona anche senza chiave.'],
 ['L\'AI non risponde','In Impostazioni → Intelligenza artificiale premi «Salva e prova»: l\'app ti dice se la chiave funziona. Se Google risponde «limite superato», aspetta qualche minuto. Serve la connessione a internet.'],
 ['La notifica delle calorie non si aggiorna','Le calorie mangiate si aggiornano ogni volta che segni qualcosa; quelle consumate ogni mezz\'ora circa. Se il telefono limita le app in sottofondo, togli le restrizioni della batteria per InForma. Su Xiaomi, Redmi, Huawei, Oppo e simili attiva anche «Avvio automatico».'],
 ['Come funziona il collegamento con Cosa cucino?','Se hai anche Cosa cucino sullo stesso telefono, le due app si parlano. Quando segni un pasto puoi togliere dal magazzino quello che hai mangiato. Dal piano del nutrizionista vedi cosa hai in casa e mandi alla lista della spesa quello che manca. Apri Cosa cucino almeno una volta dopo l\'aggiornamento, così InForma vede il magazzino.'],
 ['Come funziona il contapassi?','In Allenamenti attiva «Contapassi del telefono» e consenti il permesso «Attività fisica». Il telefono conta i passi da solo, anche ad app chiusa, e l\'app li legge ogni mezz\'ora circa. Conta solo i passi fatti con il telefono addosso e comincia da quando lo attivi. Se scrivi i passi a mano (per esempio quelli dello smartwatch), per quel giorno valgono i tuoi.'],
 ['Come metto i widget?','Tieni premuto su uno spazio vuoto della schermata principale, scegli «Widget» e cerca InForma («Calorie di oggi») o Cosa cucino («Lista della spesa»). Il widget di InForma si aggiorna ogni mezz\'ora circa e ogni volta che segni qualcosa.'],
 ['Dove finiscono i miei dati?','Restano sul tuo telefono. Non c\'è nessun account e lo sviluppatore non riceve nulla. Solo quando usi l\'AI, il testo o le immagini che scegli vengono inviati a Google Gemini. I dettagli sono nell\'Informativa sulla privacy.'],
 ['Se cambio telefono perdo tutto?','In Impostazioni → I tuoi dati puoi copiare un backup e incollarlo nel nuovo telefono con «Ripristina un backup». Se il backup di Android è attivo, il sistema può anche ripristinare i dati da solo.'],
 ['Come cancello tutti i miei dati?','In Impostazioni → I tuoi dati → Elimina tutti i miei dati. Puoi anche disinstallare l\'app.'],
 ['Posso usarla se ho meno di 18 anni?','Puoi usare il diario per mantenere il peso, ma l\'app non calcola diete dimagranti sotto i 18 anni e le funzioni di intelligenza artificiale sono riservate ai maggiorenni. Per cambiare peso parlane con il medico.'],
 ['Il cibo mi crea ansia o senso di colpa','Non sei solo e se ne può parlare. Puoi rivolgerti al tuo medico o chiamare il numero verde SOS Disturbi Alimentari <b>800 180 969</b>. In quei momenti è meglio mettere in pausa il conteggio delle calorie.']
]},

calc:{t:'Come calcolo i tuoi numeri',html:`
<h3>Metabolismo basale</h3>
<p>Se lo hai misurato uso il tuo valore. Se conosci la massa grassa uso la formula di <b>Katch-McArdle</b> (370 + 21,6 × massa magra). Altrimenti la formula di <b>Mifflin-St Jeor</b>, la più accurata tra quelle che usano solo peso, altezza, età e sesso.</p>
<h3>Consumo della giornata</h3>
<p>Metabolismo basale × livello di attività della scheda. Nei giorni in cui segni i passi uso invece la vita sedentaria (× 1,2) più le calorie dei passi: la lunghezza del passo la ricavo dalla tua altezza, e camminare costa circa 0,5 kcal per kg di peso per ogni km. I primi 3.000 passi sono già compresi nella vita sedentaria.</p>
<h3>Allenamenti</h3>
<p>Calorie = (MET − 1) × peso × ore: solo quelle in più rispetto allo stare fermi. I valori MET vengono dal <b>Compendium of Physical Activities</b>. Se inserisci le calorie dello smartwatch, uso quelle.</p>
<h3>Budget</h3>
<p>Per dimagrire tolgo dal consumo le calorie del ritmo scelto (1 kg di grasso vale circa 7.700 kcal). Per sicurezza il budget non scende mai sotto il metabolismo basale né sotto 1.500 kcal per gli uomini e 1.200 per le donne. Se carichi il piano del nutrizionista, il budget è quello del piano.</p>
<h3>Calorie consumate nella notifica</h3>
<p>Metabolismo e movimento di base contati fino all'ora attuale, più i passi e gli allenamenti segnati oggi.</p>
<h3>Proiezione e consumo misurato</h3>
<p>Simulo il tuo peso giorno per giorno, ricalcolando il metabolismo mentre cambi peso. Con almeno 3 settimane di pesate e diario confronto le calorie mangiate con la tendenza del peso e misuro il tuo consumo reale: da lì budget e proiezioni usano quel valore.</p>`},

terms:{t:'Termini e condizioni',html:`
<p class="upd">Ultimo aggiornamento: {{DATA}}</p>
<h3>1. Chi siamo</h3>
<p>«InForma» (l'«App») è sviluppata e distribuita da {{NOME}} (lo «Sviluppatore»), contattabile all'indirizzo {{EMAIL}}. Usando l'App accetti questi Termini. Se non li accetti, non usare l'App.</p>
<h3>2. Cosa offre l'App</h3>
<p>L'App permette di tenere un diario alimentare, dei passi, degli allenamenti e del peso, di calcolare stime di metabolismo, consumo e fabbisogno calorico, di vedere grafici e proiezioni, di stimare i pasti e leggere un piano alimentare con l'intelligenza artificiale e di ricevere una notifica facoltativa con le calorie del giorno. L'App è gratuita, non richiede account, non contiene pubblicità né acquisti.</p>
<h3>3. Età</h3>
<p>L'App può essere usata dai 14 anni per tenere il diario e mantenere il peso. Sotto i 18 anni l'App non calcola diete per dimagrire o aumentare di peso. Le funzioni di intelligenza artificiale sono riservate a chi ha compiuto <b>18 anni</b>, come richiesto dai termini di Google Gemini.</p>
<h3>4. Non è un dispositivo medico</h3>
<p>L'App <b>non è un dispositivo medico</b>, non fa diagnosi e non fornisce consulenza medica, dietetica o nutrizionale; non sostituisce medico, dietista o nutrizionista. Calcoli, budget, proiezioni e stime sono indicativi. Prima di iniziare una dieta, in particolare in caso di malattie, gravidanza, allattamento, disturbi alimentari o farmaci, rivolgiti a un professionista sanitario.</p>
<h3>5. Servizio di intelligenza artificiale di terze parti</h3>
<p>Per stimare i pasti scritti a parole e leggere il piano del nutrizionista l'App usa Google Gemini tramite una chiave API personale che ottieni da Google. L'uso di Gemini è regolato dai termini di Google, che accetti direttamente con Google. Disponibilità, limiti, condizioni ed eventuali costi dipendono solo da Google. Le stime e le alternative proposte dall'AI possono essere sbagliate: controllale prima di salvarle.</p>
<h3>6. Il piano del nutrizionista</h3>
<p>Carica solo piani alimentari che ti sono stati prescritti o che hai il diritto di usare. Le alternative proposte dall'App sono suggerimenti con calorie simili e non sostituiscono le indicazioni del tuo nutrizionista: in caso di dubbio chiedi a lui.</p>
<h3>7. Uso consentito</h3>
<p>Puoi usare l'App solo per scopi personali e non commerciali. Non puoi usarla per violare la legge o i termini di Google, né copiare, modificare o redistribuire l'App, salvo quanto consentito dalla legge.</p>
<h3>8. Proprietà intellettuale</h3>
<p>Nome, grafica, icone e codice dell'App appartengono allo Sviluppatore, salvo i componenti di terzi indicati in «Licenze e crediti». Ti è concessa una licenza personale, gratuita, non esclusiva, non trasferibile e revocabile per usare l'App sul tuo dispositivo.</p>
<h3>9. I tuoi dati</h3>
<p>I dati che inserisci restano sul tuo dispositivo (vedi l'Informativa sulla privacy). Sei responsabile di conservarli: disinstallando l'App o cancellandone i dati vengono persi, salvo un backup.</p>
<h3>10. Garanzie e responsabilità</h3>
<p>L'App è fornita gratuitamente, così com'è, e potrebbe contenere errori. Nei limiti consentiti dalla legge, lo Sviluppatore non risponde dei danni derivanti dall'uso delle stime, da decisioni alimentari prese sulla loro base, da interruzioni del servizio o dalla perdita di dati. Restano salvi la responsabilità per dolo o colpa grave e i diritti che la legge riconosce in modo inderogabile ai consumatori, in particolare il Codice del Consumo (D.Lgs. 206/2005).</p>
<h3>11. Modifiche</h3>
<p>Lo Sviluppatore può aggiornare l'App e questi Termini. Le modifiche importanti saranno segnalate nell'App. Puoi smettere di usare l'App in qualunque momento disinstallandola.</p>
<h3>12. Legge applicabile e foro</h3>
<p>Questi Termini sono regolati dalla legge italiana. Se sei un consumatore, per ogni controversia è competente il giudice del luogo in cui risiedi o sei domiciliato.</p>
<h3>13. Contatti</h3>
<p>Per domande o segnalazioni: {{EMAIL}}.</p>`},

privacy:{t:'Informativa sulla privacy',html:`
<p class="upd">Ultimo aggiornamento: {{DATA}} · Informativa ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679 («GDPR»)</p>
<div class="box"><b>In breve</b><ul>
<li>Niente account, niente pubblicità, niente tracciamento o statistiche.</li>
<li>Lo sviluppatore <b>non riceve nessun tuo dato</b>: tutto resta sul tuo telefono.</li>
<li>Solo quando usi l'AI, il testo o le immagini che scegli vengono inviati a Google Gemini.</li>
<li>Puoi cancellare tutto quando vuoi da Impostazioni → I tuoi dati.</li></ul></div>
<h3>1. Titolare del trattamento</h3>
<p>{{NOME}}, contattabile all'indirizzo {{EMAIL}}.</p>
<h3>2. Dati salvati sul tuo dispositivo</h3>
<p>L'App salva nella propria memoria privata sul telefono: sesso, età, altezza, peso e pesate, massa grassa e metabolismo se li inserisci, livello di attività, obiettivo, diario alimentare, passi, allenamenti, alimenti personalizzati, il piano del nutrizionista se lo carichi, le impostazioni delle notifiche, i passi contati dal telefono se attivi il contapassi e la tua chiave Gemini. Molti di questi sono <b>dati relativi alla salute</b>. Lo Sviluppatore non ha accesso a questi dati. Se il backup di Android è attivo, il sistema può includerli nel backup del tuo account Google, gestito da Google secondo le sue regole.</p>
<h3>3. Dati inviati a Google Gemini</h3>
<p>Solo quando premi «Stima con l'AI» o «Leggi il piano con l'AI», il telefono invia direttamente a Google, con la tua chiave: il testo che hai scritto, oppure le foto o il PDF della scheda alimentare che hai scelto, oltre ai dati tecnici di ogni connessione internet, come l'indirizzo IP. Non inviamo nome, peso o altri dati del profilo. Se la scheda del nutrizionista contiene il tuo nome o altri dati personali, puoi coprirli prima di fotografarla.</p>
<p>Google tratta questi dati secondo i propri termini e la propria informativa sulla privacy (policies.google.com/privacy e i Gemini API Additional Terms of Service). Google può trattare i dati anche fuori dall'Unione europea, con le garanzie che indica nella sua documentazione.</p>
<h3>4. Basi giuridiche</h3>
<p>I dati sulla salute li inserisci tu, facoltativamente, e restano sul tuo telefono per fornirti il servizio che chiedi. L'invio a Google avviene solo su tua richiesta, con il tuo consenso esplicito (art. 9, par. 2, lett. a, GDPR), che confermi prima del primo utilizzo dell'intelligenza artificiale e puoi revocare non usando più queste funzioni.</p>
<h3>5. Notifiche</h3>
<p>La notifica delle calorie è creata direttamente sul telefono con i dati che sono già lì: non usiamo servizi esterni di notifiche. Sulla schermata di blocco mostra solo «InForma», senza numeri.</p>
<h3>6. Contapassi e Cosa cucino</h3>
<p>Se attivi il contapassi, l'App legge dal sensore del telefono solo il numero dei passi e lo salva sul telefono. Se usi anche Cosa cucino, le due app si scambiano sul telefono magazzino, lista della spesa e gli alimenti da scalare: niente passa da internet. I widget mostrano i dati sulla schermata principale: chi usa il tuo telefono può vederli.</p>
<h3>7. Caratteri grafici</h3>
<p>Per mostrare i caratteri tipografici, l'App li scarica dai server di Google Fonts, che ricevono l'indirizzo IP e alcune informazioni tecniche del dispositivo.</p>
<h3>8. Conservazione</h3>
<p>I dati sul telefono restano finché non li modifichi, li cancelli o disinstalli l'App. I dati inviati a Google sono conservati secondo i termini di Google.</p>
<h3>9. I tuoi diritti</h3>
<p>Hai diritto di accesso, rettifica, cancellazione, limitazione, portabilità e opposizione, e di revocare il consenso in qualunque momento (artt. 15–22 GDPR). Poiché i dati sono sul tuo telefono, puoi esercitare questi diritti direttamente nell'App: il backup ti dà una copia di tutti i dati, e puoi modificarli o cancellarli. Per i dati presso Google rivolgiti a Google. Per qualsiasi richiesta puoi scrivere a {{EMAIL}}. Hai anche diritto di proporre reclamo al <b>Garante per la protezione dei dati personali</b> (garanteprivacy.it).</p>
<h3>10. Decisioni automatizzate</h3>
<p>Budget, stime e proiezioni sono calcolati automaticamente, ma sono solo indicazioni per te: non producono effetti giuridici. Non facciamo profilazione.</p>
<h3>11. Sicurezza</h3>
<p>I dati sono nella memoria privata dell'App, a cui le altre app non possono accedere. Proteggi il telefono con un blocco schermo e non condividere la tua chiave Gemini né i backup, che contengono i tuoi dati.</p>
<h3>12. Modifiche</h3>
<p>Se questa informativa cambia, la versione aggiornata sarà disponibile qui, con la nuova data.</p>`},

ai:{t:'Intelligenza artificiale',html:`
<p class="upd">Informazioni di trasparenza sull'uso dell'intelligenza artificiale (Regolamento UE 2024/1689, «AI Act»)</p>
<h3>Dove usiamo l'intelligenza artificiale</h3>
<p>Solo in due funzioni, che usi tu quando vuoi: <b>«Con l'AI»</b>, che stima calorie e macronutrienti di un pasto descritto a parole, e la <b>lettura del piano del nutrizionista</b>, che trasforma la scheda in un piano e propone alternative equivalenti. Il sistema è Google Gemini, fornito da Google. Le voci stimate dall'AI sono contrassegnate con «AI», le alternative proposte dall'AI con «≈».</p>
<p>Tutti gli altri calcoli (metabolismo, budget, passi, allenamenti, grafici, proiezioni) sono formule scientifiche e <b>non usano l'intelligenza artificiale</b>.</p>
<h3>Cosa può sbagliare</h3>
<p>L'AI può stimare male porzioni e calorie, leggere male una scheda scritta a mano o poco nitida, o proporre alternative non adatte a te.</p>
<h3>La decisione finale è tua</h3>
<p>Controlla sempre grammi e calorie prima di salvarli e confronta il piano letto con la scheda originale. Per qualsiasi dubbio sul piano, vale quello che dice il tuo nutrizionista.</p>`},

salute:{t:'Salute e sicurezza',html:`
<div class="box warnbox"><b>Importante</b><p>InForma non è un dispositivo medico e non dà consigli medici o nutrizionali.</p></div>
<ul>
<li><b>Prima di una dieta</b>, soprattutto se hai malattie (per esempio diabete, malattie del cuore, dei reni o della tiroide), sei in gravidanza o allattamento, prendi farmaci o hai meno di 18 anni, parlane con il medico o con un nutrizionista.</li>
<li><b>Limiti di sicurezza:</b> il budget non scende mai sotto il metabolismo basale né sotto 1.500 kcal (uomini) o 1.200 kcal (donne), e l'app non propone obiettivi sotto la soglia di normopeso (IMC 18,5). Un ritmo sopra l'1% del peso a settimana viene segnalato.</li>
<li><b>Stime:</b> calorie, consumi e proiezioni sono indicativi e possono differire dalla realtà anche del 10–20%.</li>
<li><b>Allenamenti:</b> aumenta l'intensità gradualmente e fermati se senti dolore al petto, mancanza di fiato insolita o capogiri.</li>
<li><b>Rapporto con il cibo:</b> se contare le calorie ti crea ansia, senso di colpa o pensieri ricorrenti sul cibo, fermati e parlane con il medico. Numero verde SOS Disturbi Alimentari: <b>800 180 969</b>.</li>
<li><b>Emergenze:</b> chiama il <b>112</b>.</li></ul>`},

perms:{t:'Permessi dell\'app',html:`
<p>L'App chiede solo i permessi indispensabili. <b>Non</b> accede a posizione, contatti o microfono.</p>
<ul>
<li><b>Internet:</b> per l'intelligenza artificiale di Google Gemini e per caricare i caratteri grafici.</li>
<li><b>Notifiche:</b> per la notifica delle calorie di oggi, solo se la attivi. Puoi negarle o revocarle quando vuoi.</li>
<li><b>Avvio dopo il riavvio:</b> per rimettere la notifica e riprendere il conteggio dei passi quando riaccendi o aggiorni il telefono.</li>
<li><b>Attività fisica:</b> per leggere il contapassi del telefono, solo se attivi «Contapassi del telefono». L'App legge solo il numero dei passi.</li>
<li><b>Collegamento con Cosa cucino:</b> se è installata, InForma legge il suo magazzino e la sua lista della spesa e ci manda le modifiche che scegli. Le due app comunicano solo tra loro, sul telefono.</li>
<li><b>Foto, file e fotocamera:</b> solo quando scegli tu di caricare il piano del nutrizionista, tramite la finestra di scelta di Android. L'App vede solo i file che selezioni.</li></ul>
<p>Puoi gestire tutti i permessi nelle impostazioni del telefono, alla voce dell'App.</p>`},

lic:{t:'Licenze e crediti',html:`
<h3>Caratteri</h3>
<ul>
<li><b>Cormorant Garamond</b> di Christian Thalmann: SIL Open Font License 1.1.</li>
<li><b>Manrope</b> di Mikhail Sharanda: SIL Open Font License 1.1.</li></ul>
<h3>Librerie</h3>
<ul>
<li><b>AndroidX WebKit</b>, The Android Open Source Project: Apache License 2.0.</li>
<li><b>AndroidX Core</b>, The Android Open Source Project: Apache License 2.0.</li></ul>
<h3>Modo di riconoscere gli ingredienti</h3>
<p>Il confronto tra alimenti e prodotti del magazzino usa le stesse regole di «Cosa cucino».</p>
<h3>Dati e formule</h3>
<ul>
<li>Valori degli allenamenti: Ainsworth B.E. e altri, <b>Compendium of Physical Activities</b>.</li>
<li>Metabolismo basale: formule di Mifflin-St Jeor (1990) e di Katch-McArdle.</li>
<li>Valori nutrizionali degli alimenti: medie indicative coerenti con le tabelle di composizione degli alimenti CREA e con USDA FoodData Central (dominio pubblico).</li>
<li>Lunghezza del passo e costo della camminata: stime della letteratura e dell'American College of Sports Medicine (ACSM).</li></ul>
<h3>Grafica</h3>
<p>Logo, illustrazioni e icone: realizzati per «InForma».</p>
<p>Google, Gemini, Google Fonts e Android sono marchi di Google LLC. «InForma» non è affiliata, sponsorizzata o approvata da Google.</p>
<p>I testi completi delle licenze sono disponibili su openfontlicense.org e apache.org/licenses/LICENSE-2.0.</p>`},

contatti:{t:'Contatti',html:`
<p>«InForma» è sviluppata da {{NOME}}{{CITTA}}.</p>
<p>Per domande, segnalazioni di errori, richieste sulla privacy o sui tuoi dati scrivi a: <b>{{EMAIL}}</b>.</p>
<p>Quando scrivi, indica la versione dell'App che trovi in fondo alle Impostazioni.</p>`},

wipe:{t:'Elimina i miei dati',html:`
<p>Puoi cancellare in modo definitivo tutti i dati che l'App ha salvato su questo telefono:</p>
<ul><li>scheda tecnica, obiettivo e pesate;</li><li>diario alimentare, passi e allenamenti;</li><li>alimenti personalizzati e piano del nutrizionista;</li><li>chiave Gemini e impostazioni delle notifiche.</li></ul>
<p>Lo Sviluppatore non conserva copie: se non hai un backup, dopo la cancellazione i dati non sono recuperabili. I dati già inviati a Google Gemini sono gestiti da Google secondo i suoi termini.</p>
<button type="button" class="btn-danger" id="wipebtn">Elimina tutti i miei dati</button>
<p class="wipehint" id="wipehint" aria-live="polite"></p>`}
};
