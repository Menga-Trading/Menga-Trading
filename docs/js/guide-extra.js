// Lezioni aggiuntive: prezzi, ordini, metodi per leggere il mercato, piano, alternative.
const fig = (body, caption) => `<figure><svg viewBox="0 0 320 150" role="img" aria-label="${caption}">${body}</svg><figcaption>${caption}</figcaption></figure>`;
const line = d => `<path class="p" d="${d}"/>`, dash = d => `<path class="d" d="${d}"/>`, txt = (x, y, t, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
const UP = 'M8 125L45 88L68 108L115 62L140 84L190 40L214 62L270 22L312 34';

export const EXTRA = [
  { id: 'mercato', title: 'Perché i prezzi si muovono', min: 3, html: `
<p>Un prezzo non è deciso da qualcuno. È l’ultimo punto in cui un compratore e un venditore si sono messi d’accordo. Se c’è più gente che vuole comprare, il prezzo sale finché qualcuno accetta di vendere. Se c’è più gente che vuole vendere, scende.</p>
<p>A spostare compratori e venditori sono soprattutto le <b>aspettative</b>. Un’azienda può annunciare utili record e perdere valore in borsa, perché tutti si aspettavano ancora di più. Quello che conta non è se la notizia è buona, ma se è migliore o peggiore del previsto.</p>
<p>Questo spiega anche perché è difficile battere il mercato: quando leggi una notizia, migliaia di professionisti l’hanno già letta e il prezzo di solito l’ha già assorbita.</p>
<p>Ci sono poi movimenti senza un motivo chiaro. I titoli del giorno dopo trovano sempre una spiegazione, ma spiegare dopo è molto più facile che prevedere prima.</p>`,
    q: 'Un’azienda annuncia ottimi utili e il prezzo scende. Come è possibile?', a: ['È sicuramente un errore', 'Il mercato si aspettava ancora di più', 'Gli utili non contano mai'], ok: 1, why: 'Il prezzo conteneva già l’attesa di utili ottimi. È arrivato qualcosa di meno, quindi è sceso.' },
  { id: 'ordini', title: 'Come si dà un ordine', min: 3, html: `
<ul><li><b>Ordine a mercato</b>: compri o vendi subito, al prezzo che c’è in quel momento. Sei quasi sicuro di entrare, non del prezzo esatto. È quello che usa il simulatore.</li>
<li><b>Ordine limite</b>: decidi tu il prezzo massimo a cui comprare, o minimo a cui vendere. Il prezzo è garantito, l’esecuzione no: se il mercato non ci arriva, resti fuori.</li>
<li><b>Stop loss</b>: chiude la posizione quando la perdita arriva al livello scelto. Di solito diventa un ordine a mercato, quindi in caso di salto puoi uscire a un prezzo peggiore.</li>
<li><b>Take profit</b>: chiude la posizione quando il guadagno arriva al livello scelto.</li></ul>
<p>Esempio: un titolo vale 100 €. Vorresti comprarlo a 95. Metti un ordine limite a 95 e aspetti. Se scende a 95 compri, se parte verso 110 non hai comprato e non hai perso niente.</p>
<p>Un errore comune è premere “compra” invece di “vendi”, o sbagliare uno zero. Prima di confermare rileggi sempre direzione, quantità e stop.</p>`,
    q: 'Vuoi comprare solo se il prezzo scende a 95. Che ordine usi?', a: ['Ordine a mercato', 'Ordine limite a 95', 'Take profit a 95'], ok: 1, why: 'L’ordine limite aspetta il tuo prezzo. Quello a mercato comprerebbe subito.' },
  { id: 'prevedere', title: 'Si può capire se il mercato salirà o scenderà?', min: 4, html: `
<p>Esistono dei metodi, ma nessuno dà certezze. Al massimo spostano un po’ le probabilità, e per chi inizia spesso nemmeno quello. Sono tre famiglie:</p>
<ul><li><b>Analisi fondamentale</b>: quanto vale davvero questa cosa? Si guardano utili, tassi di interesse, economia. Ragiona in mesi o anni.</li>
<li><b>Analisi tecnica</b>: cosa ha fatto il prezzo finora? Si guardano i grafici. Ragiona in ore, giorni o settimane.</li>
<li><b>Notizie e calendario</b>: cosa sta per succedere? Si guardano i dati in uscita e le decisioni delle banche centrali.</li></ul>
<p>Quanto funzionano per una persona comune? Ecco cosa hanno trovato alcuni studi:</p>
<ul><li>In Brasile, tra chi ha iniziato a fare trading giornaliero sui futures azionari nel 2013-2015 e ha insistito per almeno 300 giorni, il <b>97% ha perso denaro</b>. Gli autori non hanno trovato segni che con la pratica si migliorasse.</li>
<li>A Taiwan, tra il 1992 e il 2006, <b>meno dell’1%</b> di chi faceva trading giornaliero guadagnava in modo costante dopo i costi.</li>
<li>Nemmeno i professionisti ci riescono spesso: a giugno 2026, <b>circa 98 fondi su 100</b> tra quelli azionari globali in euro avevano reso meno del loro indice di riferimento in dieci anni.</li></ul>
<p>Quindi la domanda utile non è “come indovino?”, ma “cosa succede quando sbaglio?”. Per questo lo stop loss e la dimensione della posizione contano più della previsione.</p>`,
    q: 'Un corso promette un metodo che indovina il mercato 9 volte su 10. Cosa pensi?', a: ['Lo compro, si ripaga subito', 'È quasi certamente falso', 'Basta provarlo con pochi soldi veri'], ok: 1, why: 'Chi avesse un metodo simile lo userebbe in silenzio. Le promesse di precisione sono un classico segnale di truffa.' },
  { id: 'fondamentale', title: 'Analisi fondamentale: quanto vale davvero?', min: 4, html: `
<p>L’idea è semplice: stimo un valore ragionevole e lo confronto con il prezzo. Se il prezzo è molto più basso, forse conviene comprare.</p>
<p><b>Per un’azienda</b> si guardano di solito:</p>
<ul><li>ricavi e utili: crescono o calano?</li><li>debiti: riesce a pagarli?</li><li>il rapporto <b>prezzo/utili</b> (P/E): quante volte paghi gli utili di un anno. Un’azienda che costa 200 € per azione e ne guadagna 10 ha un P/E di 20. Da solo non dice se è cara: si confronta con aziende simili.</li></ul>
<p><b>Per un indice, una valuta o una materia prima</b> si guarda l’economia: crescita, inflazione, lavoro e soprattutto i <b>tassi di interesse</b>. In genere, quando i tassi salgono più del previsto le azioni soffrono e la valuta di quel Paese si rafforza. In genere, non sempre.</p>
<p><b>Il limite:</b> anche se hai ragione sul valore, il prezzo può andare dalla parte opposta per mesi. Senza leva puoi aspettare. Con la leva vieni chiuso prima di avere ragione. Per questo l’analisi fondamentale si adatta meglio a chi investe nel tempo.</p>`,
    q: 'Hai ragione: quell’azione vale di più. Perché con leva 5 puoi perdere lo stesso?', a: ['Perché il prezzo può scendere molto prima di risalire', 'Perché la leva abbassa il valore dell’azienda', 'Non è possibile'], ok: 0, why: 'Con leva 5 un calo del 10% ti toglie già metà del margine. Il mercato può metterci mesi a darti ragione.' },
  { id: 'tecnica', title: 'Analisi tecnica: leggere un grafico', min: 5, html: `
<p>Chi usa l’analisi tecnica pensa che nel comportamento passato del prezzo ci siano tracce utili. I tre concetti di base sono questi.</p>
<h4>Il trend, cioè la direzione</h4>
${fig(line(UP) + dash('M20 130L300 41') + txt(316, 100, 'minimi crescenti', 'end'), 'Trend al rialzo: ogni discesa si ferma più in alto della precedente')}
<p>Se massimi e minimi salgono, il trend è al rialzo. Se scendono, è al ribasso. Se il prezzo rimbalza tra due livelli, è <b>laterale</b>. Una regola diffusa è non andare contro il trend.</p>
<h4>Supporto e resistenza</h4>
${fig(dash('M0 32H320') + dash('M0 118H320') + line('M6 96L40 34L78 116L122 35L160 115L205 34L246 116L284 60L312 78') + txt(4, 24, 'Resistenza') + txt(4, 138, 'Supporto'), 'Il prezzo rimbalza più volte tra due livelli')}
<p>Il <b>supporto</b> è un livello dove finora il prezzo ha smesso di scendere. La <b>resistenza</b> è un livello dove ha smesso di salire. Molti mettono lo stop poco sotto il supporto: se viene superato, l’idea era sbagliata.</p>
<h4>Le candele</h4>
${fig('<path class="w" d="M90 18V132M220 18V132"/><rect class="up" x="72" y="45" width="36" height="60"/><rect class="dn" x="202" y="45" width="36" height="60"/>' + txt(116, 49, 'chiusura') + txt(116, 109, 'apertura') + txt(246, 49, 'apertura') + txt(246, 109, 'chiusura') + txt(97, 24, 'massimo') + txt(97, 134, 'minimo'), 'A sinistra una giornata al rialzo, a destra una al ribasso')}
<p>Ogni candela riassume un periodo, per esempio un giorno. Il corpo va dal prezzo di apertura a quello di chiusura. Le linee sottili arrivano al massimo e al minimo.</p>
<p><b>Funziona?</b> Una revisione del 2007 ha contato 95 studi moderni: 56 positivi, 20 negativi e 19 misti. Gli autori avvertono però che molti studi hanno difetti, per esempio provare tante regole e pubblicare solo quella riuscita, e che i guadagni sembravano reggere solo fino ai primi anni ’90.</p>`,
    q: 'Cos’è un supporto?', a: ['Un livello dove finora il prezzo ha smesso di scendere', 'La garanzia che il prezzo risalirà', 'Il servizio clienti del broker'], ok: 0, why: 'Descrive il passato. Può rompersi in qualsiasi momento, per questo serve lo stop.' },
  { id: 'indicatori', title: 'Gli indicatori più usati', min: 3, html: `
<p>Gli indicatori sono calcoli fatti sui prezzi passati. Non aggiungono informazioni nuove: le mostrano in un altro modo.</p>
${fig(line('M6 40L28 62L48 50L74 98L96 84L122 122L148 96L170 108L200 66L226 78L258 36L282 48L312 20') + '<path class="m" d="M48 52C100 70 130 104 170 104S260 72 312 46"/>' + txt(316, 90, 'media mobile', 'end') + txt(64, 114, 'prezzo', 'end'), 'La media mobile è più liscia del prezzo, ma arriva in ritardo')}
<ul><li><b>Media mobile</b>: la media degli ultimi giorni, per esempio 50 o 200. Prezzo sopra la media: trend considerato positivo. Sotto: negativo. Quando segnala un cambio, il movimento è già iniziato.</li>
<li><b>RSI</b>: un numero da 0 a 100 che misura la forza degli ultimi movimenti. Per convenzione sopra 70 si parla di ipercomprato, sotto 30 di ipervenduto. In un trend forte può restare sopra 70 a lungo.</li>
<li><b>Volumi</b>: quanto si è scambiato. Un movimento con molti scambi è considerato più solido.</li>
<li><b>Volatilità</b>: quanto oscilla di solito il prezzo. È forse la più utile per te: ti aiuta a non mettere lo stop troppo vicino.</li></ul>
<p>Mettere dieci indicatori sullo stesso grafico non aiuta. Quasi tutti nascono dagli stessi prezzi, quindi si danno ragione a vicenda.</p>`,
    q: 'L’RSI è a 75. Cosa sai con certezza?', a: ['Che il prezzo scenderà', 'Che di recente è salito con forza', 'Che è il momento di comprare'], ok: 1, why: 'L’RSI descrive quello che è successo. Un prezzo ipercomprato può continuare a salire.' },
  { id: 'notizie', title: 'Notizie e calendario economico', min: 3, html: `
<p>Molti movimenti forti arrivano in momenti già noti. Il <b>calendario economico</b> elenca data, ora e previsione degli esperti per ogni dato in uscita. Lo trovi gratis su molti siti finanziari e nelle app dei broker.</p>
<p>Gli appuntamenti che pesano di più:</p>
<ul><li>le decisioni sui tassi della <b>BCE</b> in Europa e della <b>Fed</b> negli Stati Uniti;</li><li>i dati sull’<b>inflazione</b>;</li><li>i dati sul <b>lavoro</b> americano, di solito il primo venerdì del mese;</li><li>i <b>conti trimestrali</b> delle grandi aziende.</li></ul>
<p>Conta la differenza tra il dato e la previsione. Se tutti si aspettano un taglio dei tassi e il taglio arriva, il prezzo può non muoversi o anche scendere.</p>
<p>Nei minuti intorno a una notizia lo spread si allarga e i prezzi saltano: lo stop può essere eseguito molto lontano da dove l’avevi messo. Per chi inizia la scelta più prudente è <b>non avere posizioni a leva aperte</b> in quei momenti.</p>`,
    q: 'Tra dieci minuti la BCE decide sui tassi. Cosa conviene a chi inizia?', a: ['Aprire con leva alta per approfittarne', 'Stare fuori e guardare', 'Togliere lo stop per non farsi buttare fuori'], ok: 1, why: 'In quei minuti spread e salti di prezzo sono al massimo. Guardare non costa niente.' },
  { id: 'motori', title: 'Cosa muove ogni mercato', min: 3, html: `
<p>Prima di scegliere un mercato, chiediti se sai cosa lo fa muovere. Queste sono le cose che pesano più spesso nei mercati del simulatore.</p>
<table><tr><th>Mercato</th><th>Cosa lo muove</th></tr>
<tr><td>Euro / dollaro</td><td>Differenza tra i tassi di BCE e Fed, inflazione, crescita</td></tr>
<tr><td>Oro</td><td>Tassi reali, forza del dollaro, paura e tensioni internazionali</td></tr>
<tr><td>Indice USA</td><td>Utili delle grandi aziende, tassi della Fed, clima generale</td></tr>
<tr><td>Petrolio</td><td>Decisioni dei Paesi produttori, scorte, crescita mondiale, guerre</td></tr>
<tr><td>Azione singola</td><td>Conti e notizie dell’azienda, andamento del settore</td></tr>
<tr><td>Bitcoin</td><td>Umore degli investitori, regole, liquidità. Non ha utili da misurare</td></tr></table>
<p>Nell’app i prezzi sono casuali, quindi queste cause non agiscono. Servono quando guarderai mercati veri.</p>`,
    q: 'Quale mercato risente di più dei conti di una sola azienda?', a: ['Euro / dollaro', 'L’azione singola', 'Oro'], ok: 1, why: 'Un indice raccoglie tante aziende e attenua il colpo. L’azione singola lo prende in pieno.' },
  { id: 'aspettativa', title: 'Indovinare spesso non basta', min: 4, html: `
<p>Quello che conta non è solo <b>quante volte</b> hai ragione, ma <b>quanto</b> guadagni quando hai ragione e quanto perdi quando sbagli.</p>
<p>Marta ha ragione 8 volte su 10. Ogni volta guadagna 20 €, ma quando sbaglia perde 100 €. Totale: 160 − 200 = <b>−40 €</b>.</p>
<p>Paolo ha ragione 4 volte su 10. Ogni volta guadagna 200 €, quando sbaglia perde 100 €. Totale: 800 − 600 = <b>+200 €</b>.</p>
<p>Ecco quante volte devi avere ragione per andare in pari, prima dei costi:</p>
<table><tr><th>Se quando vinci prendi</th><th>Devi indovinare</th></tr><tr><td>quanto rischi</td><td>50 volte su 100</td></tr><tr><td>il doppio di quanto rischi</td><td>33 su 100</td></tr><tr><td>il triplo di quanto rischi</td><td>25 su 100</td></tr></table>
<p>Sembra un trucco: basta puntare al triplo? No. Un obiettivo più lontano viene raggiunto più di rado. Se i movimenti sono casuali le due cose si compensano esattamente, e restano i costi.</p>
<p>Puoi vederlo nella prova guidata: rischi 100 per prenderne 200, e a lungo andare arrivi all’obiettivo circa una volta su tre.</p>`,
    q: 'Rischi 50 € per guadagnarne 100. Quante volte devi avere ragione per andare in pari?', a: ['Circa una su tre', 'Una su due', 'Tre su quattro'], ok: 0, why: 'Una vincita da 100 paga due perdite da 50. Con i costi ne serve un po’ di più.' },
  { id: 'piano', title: 'Costruire un piano e metterlo alla prova', min: 4, html: `
<p>Un piano serve a decidere a mente fredda. Se non riesci a scriverlo in poche righe, è una sensazione, non un metodo. Rispondi a queste domande <b>prima</b> di aprire:</p>
<ol><li>Cosa mi fa pensare che salirà o scenderà?</li><li>A quale prezzo capisco di aver sbagliato? Lì va lo stop.</li><li>Dove esco se va bene?</li><li>Quanti euro perdo se sbaglio? Massimo l’1% del capitale.</li><li>Ci sono notizie importanti in arrivo?</li><li>Quando mi fermo per oggi, o per questo mese?</li></ol>
<p>Un esempio: “L’indice sta salendo da settimane ed è tornato vicino al supporto. Compro. Stop poco sotto il supporto, obiettivo al doppio della distanza. Rischio 50 €. Nessun dato importante fino a giovedì.” Può andare male lo stesso, ma dopo saprai <b>perché</b>.</p>
<p>Poi si verifica: almeno 30 operazioni con soldi virtuali e sempre le stesse regole. Dieci non bastano, perché la fortuna pesa troppo. Se cambi regola dopo ogni perdita non saprai mai se funzionava.</p>
<p>Attenzione al <b>backtest</b>, cioè provare una regola sui prezzi passati. Se ne provi cento, qualcuna sembrerà geniale solo per caso.</p>`,
    q: 'Dopo 5 operazioni in guadagno, il tuo metodo funziona?', a: ['Sì, posso aumentare la leva', 'Non lo so ancora, sono troppo poche', 'Sì, passo ai soldi veri'], ok: 1, why: 'Tirando una moneta, cinque teste di fila capitano circa a una persona su 32.' },
  { id: 'alternative', title: 'Le alternative senza leva', min: 3, html: `
<p>Se il tuo obiettivo è mettere da parte e far crescere dei soldi, il trading a leva non è l’unica strada e di solito non è la più adatta.</p>
<ul><li><b>Fondo per le emergenze</b>: prima di tutto, qualche mese di spese su un conto sempre disponibile.</li>
<li><b>Titoli di Stato e conti deposito</b>: rendimento più basso e più prevedibile. Il prezzo dei titoli può scendere se vendi prima della scadenza.</li>
<li><b>ETF su indici mondiali</b>: con una sola quota hai centinaia o migliaia di aziende e costi bassi. Può scendere molto, anche oltre il 30-50% nelle crisi peggiori, quindi serve tempo: si ragiona su dieci anni o più.</li>
<li><b>Piano di accumulo (PAC)</b>: versi una cifra fissa ogni mese. Non devi indovinare il momento giusto.</li></ul>
<p>Trovi rischi, rendimenti e tasse di ognuno nella sezione <a href="#confronta">Confronta</a>.</p>
<p>La differenza principale: chi compra un ETF senza leva e il mercato scende può aspettare. Chi è a leva viene chiuso.</p>
<p>Si possono anche separare le due cose: la gran parte dei risparmi in strumenti semplici, e una cifra piccola, che puoi perdere, per imparare il trading.</p>`,
    q: 'Cosa rende un PAC diverso dal trading?', a: ['Garantisce un guadagno', 'Non devi indovinare quando comprare', 'Usa una leva più bassa'], ok: 1, why: 'Compri a intervalli fissi, a prezzi alti e bassi. Il guadagno però non è garantito.' },
];

export const CHAPTERS = [
  ['Le basi', ['base', 'mercato', 'broker', 'direzione', 'ordini']],
  ['Come funziona la leva', ['leva', 'margine', 'strumenti', 'costi']],
  ['Capire se sale o scende', ['prevedere', 'ricchi', 'fondamentale', 'tecnica', 'indicatori', 'notizie', 'motori']],
  ['Gestire il rischio', ['rischio', 'aspettativa', 'piano', 'testa']],
  ['Usare soldi veri con prudenza', ['regole', 'truffe', 'tasse']],
  ['Investire nel tempo, senza leva', ['investire', 'alternative', 'composto', 'diversificare', 'etf', 'obbligazioni', 'costi-invest', 'primi-passi']],
];

export const EXTRA_GLOSSARY = [
  ['Analisi fondamentale', 'Studio di utili, tassi ed economia per stimare quanto vale qualcosa.'],
  ['Analisi tecnica', 'Studio dei grafici e dei prezzi passati.'],
  ['Backtest', 'Prova di una regola sui prezzi passati.'],
  ['Calendario economico', 'Elenco di date e previsioni dei dati che possono muovere i mercati.'],
  ['Candela', 'Disegno che riassume apertura, chiusura, massimo e minimo di un periodo.'],
  ['Diversificazione', 'Dividere i soldi su molte cose diverse, così una che va male pesa meno.'],
  ['Drawdown', 'Quanto è sceso il conto rispetto al suo punto più alto.'],
  ['Indice', 'Numero che segue il prezzo di un gruppo di titoli, per esempio le grandi aziende USA.'],
  ['Media mobile', 'Media dei prezzi degli ultimi giorni, aggiornata ogni giorno.'],
  ['Ordine a mercato', 'Compra o vende subito al prezzo del momento.'],
  ['Ordine limite', 'Compra o vende solo al prezzo che hai scelto o a uno migliore.'],
  ['PAC', 'Piano di accumulo: versare una cifra fissa a intervalli regolari.'],
  ['P/E', 'Prezzo diviso utili per azione: quante volte paghi gli utili di un anno.'],
  ['Resistenza', 'Livello dove finora il prezzo ha smesso di salire.'],
  ['RSI', 'Indicatore da 0 a 100 sulla forza degli ultimi movimenti.'],
  ['Supporto', 'Livello dove finora il prezzo ha smesso di scendere.'],
  ['Trend', 'Direzione prevalente del prezzo: rialzo, ribasso o laterale.'],
];

export const EXTRA_SOURCES = [
  ['Chague, De-Losso, Giovannetti: “Day trading for a living?”, Brasile', 'https://ideas.repec.org/p/spa/wpaper/2019wpecon47.html'],
  ['Barber, Lee, Liu, Odean (2014): trading giornaliero a Taiwan', 'https://ideas.repec.org/a/eee/finmar/v18y2014icp1-24.html'],
  ['Park, Irwin (2007): cosa sappiamo sui guadagni dell’analisi tecnica', 'https://econpapers.repec.org/RePEc:bla:jecsur:v:21:y:2007:i:4:p:786-826'],
  ['S&P, SPIVA Europa, metà 2026: fondi e indici a confronto', 'https://www.spglobal.com/spdji/en/documents/spiva/spiva-europe-mid-year-2026.pdf'],
];
