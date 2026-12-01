/* Cosa cucino: aiuto, domande frequenti e note legali.
   ►► COMPILA QUI i tuoi dati: compaiono in Termini, Privacy e Contatti. ◄◄ */
window.CCDEV={
  nome:'',      /* es. 'Mario Rossi' */
  email:'',     /* es. 'cosacucino.app@gmail.com' */
  citta:''      /* facoltativo, es. 'Milano' */
};
window.CCDOCS_DATE='1 dicembre 2026';

/* Nei testi: {{NOME}}, {{EMAIL}}, {{DATA}} vengono sostituiti dall'app. */
window.CCDOCS={

faq:{t:'Domande frequenti',search:true,items:[
 ['Come funziona il collegamento con InForma?','Se hai anche InForma sullo stesso telefono, quando segni un pasto in InForma puoi togliere dal magazzino quello che hai mangiato. Dal piano del nutrizionista di InForma puoi mandare alla lista della spesa quello che manca. Le modifiche arrivano qui da sole, anche ad app chiusa.'],
 ['Come metto il widget della spesa?','Tieni premuto su uno spazio vuoto della schermata principale, scegli «Widget» e cerca Cosa cucino («Lista della spesa»). Toccalo per aprire la lista.'],
 ['Come funziona l\'app, in breve?','Scrivi cosa hai in casa nel <b>Magazzino</b>. In <b>Crea</b> scegli calorie, portate e tempo: l\'intelligenza artificiale inventa ricette con quello che hai. Quando fai la spesa, spunti i prodotti nella <b>Lista della spesa</b> e con un tocco passano nel magazzino. Le ricette che ti piacciono le trovi in <b>Salvate</b>.'],
 ['Serve internet?','Solo per creare le ricette e il menu del giorno, perché li scrive Google Gemini. Lista della spesa, magazzino e ricette salvate funzionano anche senza connessione.'],
 ['Perché serve una chiave Gemini? Costa qualcosa?','Le ricette le scrive Google Gemini, e Google chiede una chiave personale per usarlo. La crei su aistudio.google.com/apikey. Google offre un uso gratuito con dei limiti giornalieri; condizioni, limiti ed eventuali costi li decide Google e possono cambiare. L\'app non ti fa pagare nulla.'],
 ['Che cosa vuol dire «hai superato il limite gratuito»?','Google limita quante richieste gratuite puoi fare al minuto e al giorno. Aspetta qualche minuto (a volte fino al giorno dopo) e riprova. Non è un problema dell\'app né del tuo telefono.'],
 ['Dove finiscono i miei dati?','Restano sul tuo telefono. Non c\'è nessun account e lo sviluppatore non riceve nulla. Solo quando chiedi una ricetta o il menu del giorno, l\'app invia a Google Gemini gli ingredienti, le tue preferenze, i gusti e le allergie che hai indicato, perché servono a scrivere la ricetta. I dettagli sono nell\'Informativa sulla privacy.'],
 ['Le calorie sono precise?','Sono stime. L\'AI calcola le calorie degli ingredienti e l\'app ricontrolla la somma, adattando le dosi se l\'AI ha sbagliato di poco. Per essere precisi, pesa gli ingredienti a crudo. Se non ti interessano, puoi spegnerle in Impostazioni → Calorie nelle ricette.'],
 ['Posso fidarmi del filtro allergie?','È un aiuto in più, non una garanzia. Le allergie vengono date all\'AI come regola assoluta e l\'app controlla anche gli ingredienti, mostrando un riquadro rosso se trova qualcosa di sospetto. Però l\'AI può sbagliare e non conosce la composizione esatta dei prodotti che compri: <b>controlla sempre le etichette</b>. In caso di reazione allergica chiama subito il 112.'],
 ['Perché un ingrediente è segnato «da comprare»?','Non è nel tuo magazzino. Puoi decidere quanti ingredienti da comprare accettare con «Da comprare» in Crea. Con «Aggiungi alla spesa» finiscono subito nella lista.'],
 ['Cosa fa «L\'ho cucinata»?','Toglie dal magazzino le quantità usate nella ricetta. Se un ingrediente finisce, compare tra i suggerimenti della lista della spesa. Puoi sempre annullare dal messaggio in basso.'],
 ['Come passo i prodotti dalla spesa al magazzino?','Nella lista della spesa tocca il cerchio accanto ai prodotti che metti nel carrello, poi premi «Metti nel magazzino». Se manca una quantità, l\'app te la chiede.'],
 ['Non mi arriva la notifica del menu del giorno','Controlla in Impostazioni che la notifica sia attiva e che non ci siano avvisi gialli. Togli le restrizioni della batteria per l\'app. Su Xiaomi, Redmi, Huawei, Oppo e simili attiva anche «Avvio automatico» nelle impostazioni del telefono. Poi usa «Prova ad app chiusa»: se dopo un minuto arriva, è tutto a posto.'],
 ['Le ricette ci mettono tanto','Di solito bastano pochi secondi. Se Google è molto occupato o i vincoli sono molto stretti può servire di più: l\'app prova da sola più modelli. Il tempo impiegato lo vedi sotto il pulsante «Crea ricette».'],
 ['Le dosi sono per quante persone?','Sempre per una persona. Per più persone moltiplica le quantità.'],
 ['Se cambio telefono perdo tutto?','I dati sono salvati solo su questo telefono. Se il backup di Android è attivo, il sistema può ripristinarli sul nuovo telefono; altrimenti vanno persi. Disinstallando l\'app vengono cancellati.'],
 ['Come rivedo i tutorial?','In Impostazioni → Tutorial puoi rivedere quello di ogni sezione, oppure farli ripartire tutti da capo.'],
 ['Come cancello tutti i miei dati?','In Impostazioni → Note legali → Elimina tutti i miei dati. Puoi anche disinstallare l\'app.'],
 ['L\'app è adatta ai minori?','No: è pensata per persone maggiorenni, anche perché i termini di Google Gemini richiedono 18 anni.'],
 ['Ho trovato un errore o una ricetta strana','Scrivici: trovi i contatti in Impostazioni → Note legali → Contatti. Se una ricetta ti sembra pericolosa o sbagliata, non prepararla.']
]},

terms:{t:'Termini e condizioni',html:`
<p class="upd">Ultimo aggiornamento: {{DATA}}</p>
<h3>1. Chi siamo</h3>
<p>«Cosa cucino» (l'«App») è sviluppata e distribuita da {{NOME}} (lo «Sviluppatore»), contattabile all'indirizzo {{EMAIL}}. Usando l'App accetti questi Termini. Se non li accetti, non usare l'App.</p>
<h3>2. Cosa offre l'App</h3>
<p>L'App permette di gestire una lista della spesa e un elenco degli alimenti in casa, di ottenere proposte di ricette e un menu giornaliero generati con l'intelligenza artificiale e di ricevere una notifica giornaliera facoltativa. L'App è gratuita, non richiede account, non contiene pubblicità né acquisti.</p>
<h3>3. Età</h3>
<p>L'App è riservata a persone che hanno compiuto <b>18 anni</b>. Le funzioni di intelligenza artificiale usano Google Gemini, i cui termini d'uso richiedono la maggiore età.</p>
<h3>4. Servizio di intelligenza artificiale di terze parti</h3>
<p>Per creare ricette l'App usa Google Gemini tramite una chiave API personale che ottieni da Google. L'uso di Gemini è regolato dai termini di Google (Google APIs Terms of Service e Gemini API Additional Terms of Service), che accetti direttamente con Google. Disponibilità, limiti, condizioni ed eventuali costi del servizio dipendono solo da Google e possono cambiare. Lo Sviluppatore non controlla il servizio di Google e non risponde di sue interruzioni o modifiche. La chiave è personale: non condividerla.</p>
<h3>5. Contenuti generati dall'intelligenza artificiale</h3>
<p>Ricette, menu, dosi, calorie, valori nutrizionali, tempi e consigli sono <b>generati automaticamente</b> e possono contenere errori, imprecisioni o omissioni. Hanno scopo informativo e di ispirazione in cucina. Prima di preparare un piatto verifica ingredienti, quantità, cotture, conservazione e igiene degli alimenti, e usa il buon senso.</p>
<h3>6. Salute, allergie e alimentazione</h3>
<p>L'App <b>non è un dispositivo medico</b> e non fornisce consulenza medica, dietetica o nutrizionale; non sostituisce medico, dietista o nutrizionista. Il filtro su allergie e intolleranze è un aiuto e <b>non garantisce</b> l'assenza di allergeni: controlla sempre le etichette dei prodotti. In presenza di allergie gravi, malattie, gravidanza, disturbi alimentari o diete prescritte rivolgiti a un professionista sanitario. In caso di reazione allergica chiama subito il 112.</p>
<h3>7. Uso consentito</h3>
<p>Puoi usare l'App solo per scopi personali e non commerciali. Non puoi usarla per violare la legge o i termini di Google, tentare di aggirare i filtri di sicurezza del servizio di intelligenza artificiale, né copiare, modificare o redistribuire l'App, salvo quanto consentito dalla legge.</p>
<h3>8. Proprietà intellettuale</h3>
<p>Nome, grafica, icone, illustrazioni e codice dell'App appartengono allo Sviluppatore, salvo i componenti di terzi indicati in «Licenze e crediti». Ti è concessa una licenza personale, gratuita, non esclusiva, non trasferibile e revocabile per usare l'App sul tuo dispositivo. Puoi usare liberamente per scopi personali le ricette che ottieni.</p>
<h3>9. I tuoi dati</h3>
<p>I dati che inserisci restano sul tuo dispositivo (vedi l'Informativa sulla privacy). Sei responsabile di conservarli: disinstallando l'App o cancellandone i dati vengono persi.</p>
<h3>10. Garanzie e responsabilità</h3>
<p>L'App è fornita gratuitamente, così com'è, e potrebbe contenere errori o non essere sempre disponibile. Nei limiti consentiti dalla legge, lo Sviluppatore non risponde dei danni derivanti dall'uso dei contenuti generati, da interruzioni del servizio o dalla perdita di dati. Restano salvi la responsabilità per dolo o colpa grave e i diritti che la legge riconosce in modo inderogabile ai consumatori, in particolare il Codice del Consumo (D.Lgs. 206/2005).</p>
<h3>11. Modifiche e cessazione</h3>
<p>Lo Sviluppatore può aggiornare l'App e questi Termini. Le modifiche importanti saranno segnalate nell'App e valgono dal momento in cui le continui a usare. Puoi smettere di usare l'App in qualunque momento disinstallandola.</p>
<h3>12. Legge applicabile e foro</h3>
<p>Questi Termini sono regolati dalla legge italiana. Se sei un consumatore, per ogni controversia è competente il giudice del luogo in cui risiedi o sei domiciliato.</p>
<h3>13. Contatti</h3>
<p>Per domande o segnalazioni: {{EMAIL}}.</p>`},

privacy:{t:'Informativa sulla privacy',html:`
<p class="upd">Ultimo aggiornamento: {{DATA}} · Informativa ai sensi degli articoli 13 e 14 del Regolamento (UE) 2016/679 («GDPR»)</p>
<div class="box"><b>In breve</b><ul>
<li>Niente account, niente pubblicità, niente tracciamento o statistiche.</li>
<li>Lo sviluppatore <b>non riceve nessun tuo dato</b>: tutto resta sul tuo telefono.</li>
<li>Solo quando chiedi una ricetta o il menu del giorno, l'App invia a Google Gemini quello che serve per scriverla.</li>
<li>Puoi cancellare tutto quando vuoi da Impostazioni → Note legali.</li></ul></div>
<h3>1. Titolare del trattamento</h3>
<p>{{NOME}}, contattabile all'indirizzo {{EMAIL}}.</p>
<h3>2. Dati salvati sul tuo dispositivo</h3>
<p>L'App salva nella propria memoria privata sul telefono: magazzino e quantità, lista della spesa, ricette salvate, preferenze per le ricette (calorie, portate, tempo, dieta, stile), gusti, allergie e intolleranze, impostazioni della notifica, la tua chiave Gemini, i nomi dei piatti già proposti e lo stato dei tutorial. Lo Sviluppatore non ha accesso a questi dati. Se il backup di Android è attivo sul tuo telefono, il sistema può includerli nel backup del tuo account Google, gestito da Google secondo le sue regole.</p>
<h3>3. Dati inviati a Google Gemini</h3>
<p>Quando premi «Crea ricette», crei il menu di oggi o, se hai attivato la notifica giornaliera, quando l'App prepara da sola il menu, il telefono invia direttamente a Google, con la tua chiave: ingredienti e quantità del magazzino, le scelte fatte (calorie, portate, tempo, dieta, stile e l'eventuale richiesta scritta), gusti, allergie e intolleranze e i nomi dei piatti già proposti, oltre ai dati tecnici di ogni connessione internet, come l'indirizzo IP. Lo scopo è solo generare la ricetta richiesta.</p>
<p>Google tratta questi dati secondo i propri termini e la propria informativa sulla privacy (policies.google.com/privacy e i Gemini API Additional Terms of Service). Secondo i termini di Google, per gli utenti nello Spazio economico europeo, in Svizzera e nel Regno Unito valgono le regole sull'uso dei dati previste per i servizi a pagamento. Google può trattare i dati anche fuori dall'Unione europea, con le garanzie che indica nella sua documentazione.</p>
<h3>4. Allergie e intolleranze (dati sulla salute)</h3>
<p>Allergie e intolleranze sono dati relativi alla salute. Inserirle è facoltativo. Se le inserisci e chiedi una ricetta, acconsenti esplicitamente al loro invio a Google Gemini per generare ricette compatibili (art. 9, par. 2, lett. a, GDPR). Puoi revocare il consenso in qualsiasi momento togliendole in Impostazioni → Gusti e allergie.</p>
<h3>5. Caratteri grafici</h3>
<p>Per mostrare i caratteri tipografici, l'App li scarica dai server di Google Fonts, che ricevono l'indirizzo IP e alcune informazioni tecniche del dispositivo.</p>
<h3>6. Notifiche</h3>
<p>La notifica del menu del giorno è creata direttamente sul telefono: non usiamo servizi esterni di notifiche push.</p>
<p><b>InForma e widget.</b> Se sullo stesso telefono hai anche InForma, le due app si scambiano sul telefono magazzino e lista della spesa: InForma può togliere dal magazzino quello che hai mangiato e aggiungere alla lista quello che manca. Niente passa da internet. Il widget mostra la lista della spesa sulla schermata principale: chi usa il tuo telefono può vederla.</p>
<h3>7. Basi giuridiche</h3>
<p>L'invio dei dati a Google avviene solo su tua richiesta e serve a fornirti il servizio che hai chiesto (art. 6, par. 1, lett. b, GDPR); per allergie e intolleranze la base è il tuo consenso esplicito (art. 9, par. 2, lett. a, GDPR), che confermi prima del primo utilizzo dell'intelligenza artificiale.</p>
<h3>8. Conservazione</h3>
<p>I dati sul telefono restano finché non li modifichi, li cancelli o disinstalli l'App. I dati inviati a Google sono conservati secondo i termini di Google.</p>
<h3>9. I tuoi diritti</h3>
<p>Hai diritto di accesso, rettifica, cancellazione, limitazione, portabilità e opposizione, e di revocare il consenso in qualunque momento senza conseguenze sui trattamenti già fatti (artt. 15–22 GDPR). Poiché i dati sono sul tuo telefono, puoi esercitare questi diritti direttamente nell'App, modificandoli o cancellandoli. Per i dati presso Google rivolgiti a Google. Per qualsiasi richiesta puoi scrivere a {{EMAIL}}. Hai anche diritto di proporre reclamo al <b>Garante per la protezione dei dati personali</b> (garanteprivacy.it).</p>
<h3>10. Decisioni automatizzate</h3>
<p>Le ricette sono generate automaticamente, ma non producono effetti giuridici né incidono in modo significativo sulla tua persona. Non facciamo profilazione.</p>
<h3>11. Minori</h3>
<p>L'App non è destinata a minori di 18 anni.</p>
<h3>12. Sicurezza</h3>
<p>I dati sono nella memoria privata dell'App, a cui le altre app non possono accedere (tranne InForma, solo per magazzino e lista della spesa, se la usi). Proteggi il telefono con un blocco schermo e non condividere la tua chiave Gemini.</p>
<h3>13. Modifiche</h3>
<p>Se questa informativa cambia, la versione aggiornata sarà disponibile qui, con la nuova data.</p>`},

ai:{t:'Intelligenza artificiale',html:`
<p class="upd">Informazioni di trasparenza sull'uso dell'intelligenza artificiale (Regolamento UE 2024/1689, «AI Act»)</p>
<h3>Dove usiamo l'intelligenza artificiale</h3>
<p>Le ricette di «Crea ricette», il menu del giorno e la sua notifica sono <b>scritti da un sistema di intelligenza artificiale</b>: Google Gemini, fornito da Google. Nell'App le ricette sono contrassegnate con l'etichetta «Creata con IA». Lista della spesa, magazzino, ricette salvate e i controlli automatici sulle ricette funzionano senza intelligenza artificiale.</p>
<h3>Cosa può sbagliare</h3>
<p>Un'intelligenza artificiale può produrre contenuti plausibili ma sbagliati: ingredienti o quantità errati, calorie stimate male, tempi di cottura non adatti, abbinamenti strani o ingredienti che non rispettano le tue esigenze.</p>
<h3>Come ti proteggiamo</h3>
<ul><li>Le tue regole (calorie, dieta, allergie, ingredienti disponibili) vengono date all'AI come vincoli.</li>
<li>L'App ricontrolla ogni ricetta: somma le calorie e adatta le dosi, segnala ingredienti da comprare, quantità superiori a quelle che hai, possibili allergeni e incompatibilità con la dieta.</li>
<li>Gli avvisi compaiono in evidenza sulla ricetta.</li></ul>
<h3>La decisione finale è tua</h3>
<p>Leggi sempre la ricetta prima di prepararla. Se qualcosa ti sembra sbagliato o pericoloso, non farlo. Puoi segnalarci i problemi dai Contatti.</p>`},

salute:{t:'Salute e allergie',html:`
<div class="box warnbox"><b>Importante</b><p>«Cosa cucino» non è un dispositivo medico e non dà consigli medici o nutrizionali.</p></div>
<ul>
<li><b>Allergie e intolleranze:</b> il filtro è un aiuto, non una garanzia. Controlla sempre le etichette: i prodotti possono contenere allergeni o tracce che l'App non può conoscere.</li>
<li><b>Calorie e valori nutrizionali</b> sono stime. Per un controllo preciso, pesa gli ingredienti a crudo.</li>
<li><b>Diete particolari</b>, malattie (per esempio diabete, celiachia, malattie renali), gravidanza, allattamento, età avanzata o disturbi alimentari: chiedi a un medico o a un dietista prima di seguire ricette o obiettivi calorici.</li>
<li><b>Sicurezza in cucina:</b> cuoci bene carne, pesce e uova; rispetta la conservazione in frigorifero e le date di scadenza; lava frutta e verdura.</li>
<li><b>Emergenze:</b> in caso di reazione allergica (difficoltà a respirare, gonfiore di labbra o gola, orticaria diffusa) chiama subito il <b>112</b>.</li></ul>`},

perms:{t:'Permessi dell\'app',html:`
<p>L'App chiede solo i permessi indispensabili. <b>Non</b> accede a posizione, contatti, foto, fotocamera, microfono o file.</p>
<ul>
<li><b>Internet:</b> per creare le ricette con Google Gemini e caricare i caratteri grafici.</li>
<li><b>Notifiche:</b> per il menu del giorno, solo se attivi la notifica. Puoi negarle o revocarle quando vuoi.</li>
<li><b>Sveglie e promemoria:</b> per mostrare la notifica all'orario esatto che hai scelto.</li>
<li><b>Avvio dopo il riavvio:</b> per riprogrammare la notifica quando riaccendi o aggiorni il telefono.</li>
<li><b>Collegamento con InForma:</b> solo le nostre app, firmate con la stessa chiave, possono leggere il magazzino e la lista della spesa e mandarci modifiche.</li>
<li><b>Mantenere attivo il dispositivo:</b> per il tempo necessario a preparare il menu ad app chiusa (meno di un minuto).</li>
<li><b>Nessuna restrizione della batteria</b> (facoltativo): te lo chiediamo solo per far arrivare la notifica anche ad app chiusa.</li></ul>
<p>Puoi gestire tutti i permessi nelle impostazioni del telefono, alla voce dell'App.</p>`},

lic:{t:'Licenze e crediti',html:`
<ul>
<li><b>Cormorant Garamond</b> di Christian Thalmann: SIL Open Font License 1.1.</li>
<li><b>Manrope</b> di Mikhail Sharanda: SIL Open Font License 1.1.</li>
<li><b>AndroidX WebKit</b>, The Android Open Source Project: Apache License 2.0.</li>
<li>Illustrazioni, icone e grafica: realizzate per «Cosa cucino».</li></ul>
<p>Google, Gemini, Google Fonts e Android sono marchi di Google LLC. «Cosa cucino» non è affiliata, sponsorizzata o approvata da Google.</p>
<p>I testi completi delle licenze sono disponibili su openfontlicense.org e apache.org/licenses/LICENSE-2.0.</p>`},

contatti:{t:'Contatti',html:`
<p>«Cosa cucino» è sviluppata da {{NOME}}{{CITTA}}.</p>
<p>Per domande, segnalazioni di errori, ricette sbagliate o pericolose, richieste sulla privacy o sui tuoi dati scrivi a: <b>{{EMAIL}}</b>.</p>
<p>Quando scrivi, indica la versione dell'App che trovi in fondo alle Impostazioni.</p>`},

wipe:{t:'Elimina i miei dati',html:`
<p>Puoi cancellare in modo definitivo tutti i dati che l'App ha salvato su questo telefono:</p>
<ul><li>magazzino e lista della spesa;</li><li>ricette salvate e menu del giorno;</li><li>gusti, allergie e preferenze;</li><li>chiave Gemini, notifica giornaliera e tutorial già visti.</li></ul>
<p>Lo Sviluppatore non conserva copie: dopo la cancellazione i dati non sono recuperabili. I dati già inviati a Google Gemini sono gestiti da Google secondo i suoi termini.</p>
<button type="button" class="btn-danger" id="wipebtn">Elimina tutti i miei dati</button>
<p class="wipehint" id="wipehint" aria-live="polite"></p>`}
};
