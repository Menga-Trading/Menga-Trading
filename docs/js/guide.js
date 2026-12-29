import { INVEST, INVEST_GLOSSARY } from './guide-invest.js';
import { EXTRA, CHAPTERS, EXTRA_GLOSSARY, EXTRA_SOURCES } from './guide-extra.js';
export { CHAPTERS };

// Testi della guida. q: domanda, a: risposte, ok: indice di quella giusta, why: spiegazione.
const BASE = [
  { id: 'base', title: 'Investire e fare trading sono due cose diverse', min: 2, html: `
<p><b>Investire</b> vuol dire comprare qualcosa e tenerlo per anni, contando sulla crescita delle aziende o sugli interessi. <b>Fare trading</b> vuol dire scommettere su movimenti di prezzo in giorni, ore o minuti.</p>
<p>Con i derivati, per ogni euro che guadagni qualcuno lo perde, e su ogni operazione paghi dei costi. Per questo la maggioranza di chi inizia chiude in perdita.</p>
<p>Se il tuo obiettivo è far crescere i risparmi nel tempo, un fondo indicizzato diversificato senza leva è di solito un punto di partenza più adatto. Il trading a leva è un’attività ad alto rischio, da fare solo con soldi che puoi perdere del tutto.</p>`,
    q: 'Quali soldi puoi usare per il trading a leva?', a: ['I risparmi per le emergenze', 'Solo soldi che puoi perdere del tutto', 'Un prestito a tasso basso'], ok: 1, why: 'Con la leva puoi perdere tutto in fretta. Emergenze e prestiti restano fuori.' },
  { id: 'broker', title: 'Il broker: chi sta tra te e il mercato', min: 3, html: `
<p>Il <b>broker</b> è la società autorizzata che esegue i tuoi ordini. Apri un conto da loro, ci versi i soldi e da lì compri e vendi. Un’app come questa non può farlo da sola.</p>
<p>Il broker guadagna in tre modi: con lo spread, con le commissioni e con gli interessi sulla leva. Nei CFD è spesso anche la <b>controparte</b>: quando perdi tu, può guadagnare lui. È legale, ma è bene saperlo.</p>
<p>Prima di versare anche un solo euro:</p>
<ul><li>cerca la società negli elenchi pubblici della <a href="https://www.consob.it">CONSOB</a> e controlla che non sia tra i siti oscurati o segnalati;</li>
<li>arriva al sito del broker digitando l’indirizzo ufficiale, non da un annuncio o da un messaggio;</li>
<li>leggi la percentuale di clienti che perdono, che il broker deve mostrare;</li>
<li>leggi il documento chiave (KID) del prodotto;</li>
<li>verifica se trattiene lui le tasse o se devi dichiararle tu.</li></ul>`,
    q: 'Come controlli se un broker è autorizzato?', a: ['Guardo le recensioni sui social', 'Lo cerco negli elenchi della CONSOB', 'Mi fido se il sito è curato'], ok: 1, why: 'Recensioni e grafica si comprano. L’autorizzazione si verifica solo negli elenchi ufficiali.' },
  { id: 'leva', title: 'La leva moltiplica guadagni e perdite', min: 3, html: `
<p>Con la leva muovi più soldi di quelli che metti. Metti 100 € con leva 10 e ne muovi 1.000: questa cifra si chiama <b>esposizione</b>.</p>
<p>Se il prezzo sale del 2%, guadagni 20 €, cioè il 20% di quello che hai messo. Se scende del 2%, perdi 20 €. La leva non rende un’idea più giusta: rende solo più grande il risultato.</p>
<table><tr><th>Metti 100 €</th><th>Prezzo +2%</th><th>Prezzo −2%</th></tr><tr><td>Senza leva</td><td>+2 €</td><td>−2 €</td></tr><tr><td>Leva 5</td><td>+10 €</td><td>−10 €</td></tr><tr><td>Leva 10</td><td>+20 €</td><td>−20 €</td></tr><tr><td>Leva 20</td><td>+40 €</td><td>−40 €</td></tr></table>
<p>Conta anche il tempo. Senza leva puoi aspettare che un ribasso passi. Con leva 20 un movimento contrario del 2,5% ti toglie già metà del margine, e il mercato può farlo in un giorno qualsiasi.</p>`,
    q: 'Metti 200 € con leva 5 e il prezzo scende del 4%. Quanto perdi?', a: ['8 €', '40 €', '200 €'], ok: 1, why: 'Muovi 1.000 €. Il 4% di 1.000 è 40 €, cioè il 20% dei tuoi 200 €.' },
  { id: 'margine', title: 'Margine e chiusura forzata', min: 3, html: `
<p>Il <b>margine</b> è la parte dei tuoi soldi bloccata come garanzia di una posizione. Il <b>capitale</b> è il saldo più o meno i risultati delle posizioni aperte.</p>
<p>Le perdite non si fermano al margine della singola posizione: intaccano tutto il conto. Quando il capitale scende al 50% del margine richiesto, il broker deve chiudere una o più posizioni senza chiederti niente. È la <b>chiusura forzata</b>, o margin close-out.</p>
<p>Per i clienti al dettaglio nell’Unione europea c’è la <b>protezione dal saldo negativo</b>: sui CFD non puoi perdere più di quanto hai sul conto. Puoi però perderlo tutto.</p>`,
    q: 'Hai 1.000 € sul conto, tutti usati come margine. Quando scatta la chiusura forzata?', a: ['Quando il capitale arriva a 500 €', 'Quando il capitale arriva a zero', 'Mai, se non tocco nulla'], ok: 0, why: 'La soglia è il 50% del margine richiesto. Qui sono 500 €.' },
  { id: 'direzione', title: 'Long e short: rialzo e ribasso', min: 2, html: `
<p><b>Long</b>: guadagni se il prezzo sale. <b>Short</b>: guadagni se il prezzo scende.</p>
<p>Vendere una cosa che non hai sembra strano. Funziona così: il broker te la “presta”, tu la vendi a 100, il prezzo scende a 90, la ricompri a 90 e la restituisci. Ti restano 10. Se invece sale a 110, per restituirla spendi 10 in più di quanto avevi incassato. Con i CFD succede tutto in automatico.</p>
<p>Nello short la perdita non ha un tetto naturale, perché un prezzo può scendere al massimo fino a zero ma può salire senza limite. Per questo uno short senza stop loss è particolarmente rischioso.</p>`,
    q: 'Sei short sul petrolio e il prezzo sale. Cosa succede?', a: ['Guadagno', 'Perdo', 'Niente'], ok: 1, why: 'Lo short punta sul ribasso. Se il prezzo sale, perdi.' },
  { id: 'strumenti', title: 'Gli strumenti per usare la leva', min: 4, html: `
<ul><li><b>CFD</b>: un contratto con il broker sulla differenza di prezzo. Non possiedi nulla. È semplice da aprire, ha costi ogni notte e il rischio è alto.</li>
<li><b>Futures</b>: contratti standard scambiati in borsa, spesso di importo grande. Le perdite possono superare quanto hai depositato. Quelli “perpetui” sulle criptovalute, secondo ESMA, probabilmente ricadono nelle stesse regole dei CFD.</li>
<li><b>Opzioni</b>: danno il diritto di comprare o vendere a un prezzo. Chi le compra rischia il premio pagato, chi le vende può perdere molto di più.</li>
<li><b>Certificati ed ETF a leva</b>: si comprano come un’azione e non puoi perdere più di quanto hai speso. La leva di solito si ricalcola ogni giorno.</li></ul>
<p>Il ricalcolo giornaliero ha un effetto poco intuitivo. Un indice perde il 10% e poi guadagna l’11,1%: è tornato in pari. Un ETF a leva 3 sullo stesso indice perde il 30% e poi guadagna il 33,3%: sta ancora sotto di circa il 7%.</p>`,
    q: 'Un ETF a leva 3 tenuto per un anno rende il triplo dell’indice?', a: ['Sì, sempre', 'No, dipende da come si muove giorno per giorno', 'Rende sempre di più'], ok: 1, why: 'La leva vale sul singolo giorno. Se il mercato oscilla molto, l’ETF perde valore anche con l’indice fermo.' },
  { id: 'costi', title: 'I costi che non si vedono', min: 2, html: `
<p>Lo <b>spread</b> è la differenza tra prezzo di acquisto e di vendita. Lo paghi appena apri: ogni posizione parte in leggera perdita.</p>
<p>Il <b>costo notturno</b> è l’interesse su tutta l’esposizione, non sul tuo margine. Con 500 € a leva 20 paghi interessi su 10.000 €. Al 6% annuo sono circa 1,64 € per notte, cioè quasi il 10% del margine in un mese.</p>
<p>A questi si aggiungono commissioni, cambio di valuta e lo <b>slippage</b>: quando il mercato salta, il tuo ordine viene eseguito a un prezzo peggiore di quello previsto.</p>`,
    q: 'Su quale cifra si paga il costo notturno?', a: ['Sul margine', 'Sull’intera esposizione', 'Solo sui guadagni'], ok: 1, why: 'Paghi l’interesse sui soldi che muovi, compresi quelli che non sono tuoi.' },
  { id: 'rischio', title: 'Decidi prima quanto puoi perdere', min: 3, html: `
<p>Una regola diffusa tra chi opera con metodo: su ogni operazione rischiare al massimo l’<b>1% del capitale</b>, al limite il 2%. Con 10.000 € sono 100 €.</p>
<p>L’ordine giusto delle decisioni è questo:</p>
<ol><li>dove metto lo <b>stop loss</b>, cioè il prezzo a cui ammetto di aver sbagliato;</li><li>quanti euro accetto di perdere;</li><li>da questi due numeri ricavo la dimensione della posizione.</li></ol>
<p>Un esempio con 10.000 € sul conto:</p>
<ol><li>Accetto di perdere l’1%, cioè <b>100 €</b>.</li><li>Metto lo stop al 2%: se il prezzo va contro di me del 2%, esco.</li><li>Mi chiedo: di quale cifra 100 € sono il 2%? Di <b>5.000 €</b>. È quanto posso muovere.</li></ol>
<p>Controprova: muovo 5.000 €, il prezzo scende del 2%, perdo 100 €. Proprio quello che avevo deciso.</p>
<p>Il conto da fare è: euro che accetto di perdere, diviso la percentuale dello stop, per 100. Quindi 100 : 2 × 100 = 5.000.</p>
<p>La leva entra solo alla fine: per muovere 5.000 € con leva 10 il broker blocca 500 € di margine. La perdita allo stop resta 100 €. Nel simulatore fa tutto il pulsante “Rischia solo l’1%”.</p>
<p>Lo stop loss non è una garanzia. Se il mercato riapre molto più in basso, vieni chiuso a quel prezzo.</p>`,
    q: 'Hai 5.000 €, rischi l’1% e metti lo stop al 5%. Quanto puoi muovere?', a: ['250 €', '1.000 €', '5.000 €'], ok: 1, why: 'Accetti di perdere 50 €, l’1% di 5.000. Con 1.000 € in movimento, un calo del 5% ti fa perdere proprio 50 €.' },
  { id: 'testa', title: 'Gli errori che fanno perdere di più', min: 2, html: `
<ul><li><b>Spostare lo stop</b> più lontano per non ammettere l’errore.</li><li><b>Raddoppiare dopo una perdita</b> per rifarsi subito.</li><li><b>Chiudere presto i guadagni</b> e lasciar correre le perdite.</li><li><b>Aumentare la leva</b> dopo qualche operazione fortunata.</li><li><b>Operare di continuo</b>: ogni operazione costa.</li></ul>
<p>Tieni un diario, fissa una perdita massima giornaliera e fermati quando la raggiungi. Se senti il bisogno di recuperare a tutti i costi, o nascondi le perdite a chi ti sta vicino, fermati e parlane con qualcuno: il trading può creare dipendenza come il gioco d’azzardo.</p>`,
    q: 'Hai appena perso tre operazioni di fila. Cosa fai?', a: ['Raddoppio la prossima', 'Mi fermo e rileggo il diario', 'Tolgo lo stop loss'], ok: 1, why: 'Voler recuperare subito è il modo più rapido di trasformare una perdita piccola in una grande.' },
  { id: 'regole', title: 'Regole e tutele in Italia', min: 3, html: `
<p>Sui CFD per clienti al dettaglio la leva massima all’apertura è:</p>
<table><tr><th>Mercato</th><th>Leva</th></tr><tr><td>Cambi principali</td><td>30:1</td></tr><tr><td>Altri cambi, oro, indici principali</td><td>20:1</td></tr><tr><td>Altre materie prime e altri indici</td><td>10:1</td></tr><tr><td>Azioni singole</td><td>5:1</td></tr><tr><td>Criptovalute</td><td>2:1</td></tr></table>
<p>Sono inoltre previsti la chiusura forzata al 50% del margine, la protezione dal saldo negativo, il divieto di bonus per farti operare e l’avviso con la percentuale di clienti in perdita.</p>
<p>Chi ti propone leva 100 o 500 opera fuori da queste regole, oppure ti chiede di diventare “cliente professionale” e rinunciare a parte delle tutele.</p>`,
    q: 'Un sito ti offre leva 500 e un bonus di benvenuto. Che segnale è?', a: ['Un’ottima occasione', 'Un segnale di allarme', 'Una cosa normale in Italia'], ok: 1, why: 'Per i clienti al dettaglio nell’Unione europea leva 500 e bonus sui CFD non sono permessi.' },
  { id: 'truffe', title: 'Riconoscere le truffe', min: 2, html: `
<p>I segnali più comuni:</p>
<ul><li>rendimenti garantiti o “senza rischio”;</li><li>volti famosi in un video che promuove un investimento, spesso falso;</li><li>un consulente che ti scrive su WhatsApp o Telegram e ti mette fretta;</li><li>la richiesta di installare un programma per controllare il tuo telefono;</li><li>una tassa da pagare prima di poter prelevare;</li><li>qualcuno che, dopo la truffa, promette di recuperare i soldi a pagamento.</li></ul>
<p>Se hai già versato, smetti di pagare, chiama subito la banca e fai denuncia alla Polizia Postale. Puoi anche segnalare il sito alla CONSOB.</p>`,
    q: 'Ti chiedono 300 € di tasse per sbloccare il prelievo. Cosa fai?', a: ['Pago, così recupero il resto', 'Non pago, chiamo la banca e denuncio', 'Aspetto qualche mese'], ok: 1, why: 'È uno schema tipico: dopo il primo pagamento ne arriva un altro.' },
  { id: 'tasse', title: 'Le tasse sui guadagni', min: 2, html: `
<p>In Italia i guadagni da CFD e altri derivati sono in genere tassati al <b>26%</b>. Per le criptovalute possedute direttamente l’aliquota è salita al <b>33%</b> dal 2026, con eccezioni.</p>
<p>Le perdite si possono usare per ridurre le tasse su guadagni compatibili entro i quattro anni successivi.</p>
<p>Se il broker è <b>sostituto d’imposta</b> (regime amministrato) calcola e versa lui. Con molti broker esteri vale il <b>regime dichiarativo</b>: dichiari tu guadagni e perdite nel quadro RT e il conto estero nel quadro RW, anche se non hai guadagnato.</p>
<p>Le regole cambiano spesso. Prima di operare con cifre importanti, chiedi a un commercialista.</p>`,
    q: 'Usi un broker estero che non trattiene le tasse. Chi le dichiara?', a: ['Il broker', 'Io', 'Nessuno, se il conto è all’estero'], ok: 1, why: 'Nel regime dichiarativo tocca a te, compreso il quadro RW per il conto estero.' },
];

export const LESSONS = CHAPTERS.flatMap(c => c[1]).map(id => [...BASE, ...EXTRA, ...INVEST].find(l => l.id === id));

export const GLOSSARY = [
  ['Broker', 'Società autorizzata che esegue i tuoi ordini e tiene il tuo conto.'],
  ['Capitale', 'Saldo del conto più o meno i risultati delle posizioni aperte.'],
  ['CFD', 'Contratto per differenza: scambi con il broker la variazione di un prezzo, senza possedere il bene.'],
  ['Chiusura forzata', 'Il broker chiude le tue posizioni quando il capitale scende al 50% del margine richiesto.'],
  ['Costo notturno', 'Interesse giornaliero sull’esposizione. Si chiama anche overnight o swap.'],
  ['Demo', 'Conto con soldi finti offerto dai broker per provare la piattaforma.'],
  ['Esposizione', 'I soldi che muovi davvero: margine per leva.'],
  ['ETF', 'Fondo che si compra in borsa come un’azione e di solito replica un indice.'],
  ['Gap', 'Salto di prezzo tra due momenti, per esempio dopo il fine settimana.'],
  ['KID', 'Documento con le informazioni chiave: rischi, costi e scenari di un prodotto.'],
  ['Leva', 'Rapporto tra esposizione e margine. Leva 10 vuol dire muovere 10 volte i tuoi soldi.'],
  ['Liquidità', 'Quanto è facile comprare e vendere senza spostare il prezzo.'],
  ['Long', 'Posizione che guadagna se il prezzo sale.'],
  ['Margine', 'Soldi bloccati a garanzia di una posizione.'],
  ['Minusvalenza', 'Perdita realizzata, utile per compensare guadagni compatibili nei quattro anni successivi.'],
  ['Pip', 'Unità minima usata per i cambi, di solito la quarta cifra decimale.'],
  ['Short', 'Posizione che guadagna se il prezzo scende.'],
  ['Slippage', 'Differenza tra il prezzo che ti aspettavi e quello a cui vieni eseguito.'],
  ['Spread', 'Differenza tra prezzo di acquisto e di vendita.'],
  ['Stop loss', 'Ordine che chiude la posizione quando la perdita arriva al livello scelto.'],
  ['Take profit', 'Ordine che chiude la posizione quando il guadagno arriva al livello scelto.'],
  ['Volatilità', 'Quanto oscilla un prezzo. Più è alta, meno leva è prudente usare.'],
  ...EXTRA_GLOSSARY,
  ...INVEST_GLOSSARY,
].sort((a, b) => a[0].localeCompare(b[0], 'it'));

export const SOURCES = [
  ...EXTRA_SOURCES,
  ['ESMA, comunicato del 27 marzo 2018: limiti di leva e conti in perdita', 'https://www.dirittobancario.it/wp-content/uploads/sites/default/files/allegati/comunicato_stampa_esma_27_marzo_2018.pdf'],
  ['ESMA, dichiarazione del 24 febbraio 2026: derivati e regole sui CFD', 'https://www.dirittobancario.it/wp-content/uploads/2026/02/Dichiarazione-ESMA-24-febbraio-2026-ESMA35-243228190-8024.pdf'],
  ['CONSOB, delibera 20976 del 20 giugno 2019 sui CFD', 'https://www.consob.it/web/consob-and-its-activities/-/consob-resolution-no.-20976-of-june-20-2019-'],
  ['Money.it, tassazione degli investimenti', 'https://www.money.it/tassazione-investimenti-come-funziona-quanto-e-come-si-paga-di-tasse'],
  ['Moneyfarm, tassazione del trading nel 2026', 'https://blog.moneyfarm.com/it/investi-in-autonomia/tassazione-trading-italia-2026/'],
];

export const CHECKS = [
  ['fondo', 'Ho da parte almeno 3-6 mesi di spese, separati da questi soldi.'],
  ['debiti', 'Non ho debiti costosi e non userei soldi presi in prestito.'],
  ['perdita', 'Se perdessi tutta la cifra, la mia vita non cambierebbe.'],
  ['consob', 'Ho trovato il broker negli elenchi ufficiali della CONSOB.'],
  ['kid', 'Ho letto il documento chiave (KID) e la percentuale di clienti in perdita.'],
  ['tasse', 'So chi dichiara e versa le tasse.'],
  ['demo', 'Ho provato anche il conto demo del broker, con prezzi reali.'],
];
