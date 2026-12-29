// Capitolo sugli investimenti e lezione sui trader ricchi, con due strumenti da provare.
export const INVEST = [
  { id: 'ricchi', title: 'Come hanno fatto i trader ricchi?', min: 4, html: `
<p>Chi si è arricchito esiste, ma sono pochi e spesso non per il motivo che sembra.</p>
<ul><li><b>Hanno mezzi diversi dai nostri.</b> Banche e fondi hanno squadre di esperti, computer veloci e costi bassissimi. Molti guadagnano anche con le commissioni sui soldi degli altri.</li>
<li><b>Hanno investito, non fatto trading.</b> Tante grandi fortune vengono da aziende fondate o tenute per decenni.</li>
<li><b>Partivano da molto.</b> Un 10% su un milione fa 100.000 €, su 1.000 € fa 100 €.</li>
<li><b>Vendono il sogno.</b> Molti “trader ricchi” sui social guadagnano con corsi, abbonamenti e compensi dai broker. Auto e schermate si possono noleggiare o falsificare.</li>
<li><b>Hanno avuto fortuna.</b> È il motivo più difficile da riconoscere, quindi provalo qui sotto.</li></ul>
<h4>Prova: mille persone giocano a testa o croce</h4>
<p>Ogni punto è una persona con 1.000 €. A ogni lancio punta tutto: metà raddoppia, metà perde tutto. Nessuna ha un metodo.</p>
<div id="coins"></div>
<p>Alla fine resta quasi sempre qualcuno con più di 100.000 €. Se lo intervistassi, ti spiegherebbe la sua strategia. Gli altri non li intervista nessuno: si chiama <b>errore del sopravvissuto</b>.</p>`,
    q: 'Vedi un trader molto ricco. Cosa ti dice sul suo metodo?', a: ['Che funziona', 'Poco: non vedo quanti hanno fatto lo stesso e perso', 'Che devo copiarlo subito'], ok: 1, why: 'Senza sapere quanti hanno fallito con lo stesso metodo, non puoi distinguere la bravura dalla fortuna.' },
  { id: 'investire', title: 'Investire: da dove arriva il guadagno', min: 3, html: `
<p>Nel trading guadagni se indovini il prossimo movimento. Quando investi, il guadagno arriva da qualcosa che produce valore mentre aspetti:</p>
<ul><li><b>Azioni</b>: possiedi un pezzo di aziende che vendono, crescono e a volte distribuiscono una parte degli utili (i <b>dividendi</b>).</li>
<li><b>Obbligazioni</b>: presti soldi a uno Stato o a un’azienda e ricevi interessi.</li>
<li><b>Depositi</b>: la banca ti paga un interesse per tenere lì i soldi.</li></ul>
<p>Con le azioni il tempo aiuta, ma non è una garanzia. L’indice mondiale in euro ha avuto un calo del 53,6% tra il 2001 e il 2009, eppure dalla fine del 2000 ha reso in media circa il 6,6% l’anno. Chi ha venduto a metà strada ha incassato solo il calo.</p>
<p>Per questo prima di scegliere <b>cosa</b> comprare si decide <b>per quanto tempo</b> si può fare a meno di quei soldi.</p>`,
    q: 'Quando investi in un indice di aziende, cosa può far crescere i tuoi soldi nel tempo?', a: ['Indovinare il prezzo di domani', 'La crescita e gli utili delle aziende', 'La leva del broker'], ok: 1, why: 'Le aziende producono valore mentre aspetti. Il prezzo però può restare basso anche per anni.' },
  { id: 'composto', title: 'Il tempo e l’interesse composto', min: 4, html: `
<p>Se lasci i guadagni investiti, l’anno dopo anche loro possono rendere. Si chiama <b>interesse composto</b>. All’inizio sembra poco, poi pesa sempre di più.</p>
<p>Esempio con 1.000 € al 5% l’anno, senza aggiungere altro:</p>
<table><tr><th>Dopo</th><th>Hai</th></tr><tr><td>10 anni</td><td>1.629 €</td></tr><tr><td>20 anni</td><td>2.653 €</td></tr><tr><td>30 anni</td><td>4.322 €</td></tr></table>
<p>Il 5% è solo un esempio: nella realtà un anno può fare +20% e quello dopo −15%.</p>
<h4>Prova: metti da parte una cifra ogni mese</h4>
<div id="pac"></div>`,
    q: 'Cosa vuol dire interesse composto?', a: ['Che la banca applica due tassi', 'Che anche i guadagni passati possono rendere', 'Che il rendimento è garantito'], ok: 1, why: 'Rendono i soldi versati e anche i guadagni lasciati lì. Vale anche al contrario: le perdite riducono la base.' },
  { id: 'diversificare', title: 'Non mettere tutto su una cosa sola', min: 3, html: `
<p>Se hai una sola azienda e fallisce, perdi tutto. Se ne hai mille e una fallisce, quasi non te ne accorgi. Questo è <b>diversificare</b>.</p>
<p>Si può diversificare in quattro modi:</p>
<ul><li><b>aziende</b>: tante invece di una;</li><li><b>Paesi</b>: non solo l’Italia;</li><li><b>tipo di investimento</b>: azioni, obbligazioni e depositi si muovono in modo diverso;</li><li><b>tempo</b>: comprare un po’ alla volta invece che tutto in un giorno.</li></ul>
<p>Attenzione alla diversificazione finta. Cinque fondi diversi che comprano tutti le stesse grandi aziende americane sono quasi un investimento solo.</p>
<p>Diversificare riduce il danno di un errore, ma non elimina il rischio: in una crisi mondiale scende quasi tutto insieme.</p>`,
    q: 'Quale di queste scelte è più diversificata?', a: ['Tre azioni di banche italiane', 'Un ETF su un indice mondiale', 'Tutto in un’azienda che conosco bene'], ok: 1, why: 'Con una quota sola hai aziende di molti Paesi e settori.' },
  { id: 'etf', title: 'Gli ETF: cosa guardare prima di comprarne uno', min: 4, html: `
<p>Un <b>ETF</b> è un fondo che si compra in borsa come un’azione. Quasi sempre copia un indice, quindi non prova a indovinare i titoli migliori e per questo costa poco.</p>
<p>Cosa controllare nella scheda:</p>
<ul><li><b>L’indice che segue</b>: mondo, Europa, un solo settore? Più è ristretto, più rischia.</li>
<li><b>Il costo annuo</b> (TER): 0,20% vuol dire 2 € l’anno ogni 1.000 €.</li>
<li><b>Accumulo o distribuzione</b>: nel primo i dividendi restano investiti, nel secondo ti arrivano sul conto.</li>
<li><b>La dimensione</b>: un fondo molto piccolo può essere chiuso o unito a un altro.</li>
<li><b>Leva o “short” nel nome</b>: sono prodotti di trading. Per investire a lungo evitali.</li>
<li><b>Il KID</b>: due o tre pagine con rischio, costi e durata consigliata.</li></ul>
<p>Per comprarlo serve un conto titoli in banca o presso un broker autorizzato. Controlla la commissione di ogni acquisto: 5 € su 100 € versati sono già il 5% perso in partenza.</p>`,
    q: 'Nel nome di un ETF leggi “3x Leveraged”. Va bene per i risparmi di lungo periodo?', a: ['Sì, rende il triplo', 'No, è uno strumento di trading', 'Sì, se costa poco'], ok: 1, why: 'La leva si ricalcola ogni giorno e nel tempo può far perdere anche se l’indice torna in pari.' },
  { id: 'obbligazioni', title: 'Obbligazioni e titoli di Stato', min: 3, html: `
<p>Con un’obbligazione <b>presti soldi</b>. In cambio ricevi interessi (la <b>cedola</b>) e, alla scadenza, il valore pieno. I BTP sono obbligazioni dello Stato italiano.</p>
<p>I rischi sono due:</p>
<ul><li><b>Chi ha ricevuto il prestito non paga.</b> Un’obbligazione che rende molto più delle altre di solito nasconde questo rischio.</li>
<li><b>I tassi salgono.</b> Hai un titolo che paga il 3%. Se ne escono di nuovi al 4%, il tuo vale meno e, se lo vendi prima della scadenza, ci perdi. Se i tassi scendono succede il contrario.</li></ul>
<p>Più lontana è la scadenza, più il prezzo oscilla. Per questo molti scelgono una scadenza vicina al momento in cui avranno bisogno dei soldi.</p>
<p>Resta l’<b>inflazione</b>: se i prezzi salgono più dell’interesse che ricevi, riavrai tutti i tuoi euro ma compreranno meno cose.</p>`,
    q: 'Hai un BTP al 3% e i nuovi escono al 4%. Cosa succede al prezzo del tuo?', a: ['Sale', 'Scende', 'Non cambia mai'], ok: 1, why: 'Nessuno paga prezzo pieno per il 3% se può avere il 4%. Se aspetti la scadenza, però, ricevi il valore pieno.' },
  { id: 'costi-invest', title: 'I costi che mangiano il rendimento', min: 3, html: `
<p>Un costo dell’1 o del 2% l’anno sembra poco. Su tanti anni cambia tutto, perché toglie anche i guadagni che quei soldi avrebbero prodotto.</p>
<p>10.000 € per 30 anni, con un rendimento del 5% l’anno prima dei costi:</p>
<table><tr><th>Costo annuo</th><th>Alla fine hai circa</th></tr><tr><td>0,2%</td><td>40.800 €</td></tr><tr><td>1%</td><td>32.400 €</td></tr><tr><td>2%</td><td>24.300 €</td></tr></table>
<p>Prima di firmare in banca chiedi per iscritto:</p>
<ol><li>quanto costa ogni anno, tutto compreso;</li><li>se c’è una commissione per entrare o per uscire;</li><li>se chi me lo propone riceve una parte di quei costi;</li><li>quanto ha reso rispetto a un indice simile, dopo i costi.</li></ol>
<p>Se la risposta non è chiara, non firmare quel giorno.</p>`,
    q: 'Due fondi seguono lo stesso indice. Uno costa lo 0,2%, l’altro il 2%. Cosa ti aspetti?', a: ['Quello caro rende di più', 'Quello economico ti lascia di più', 'Alla fine sono uguali'], ok: 1, why: 'Se seguono lo stesso indice, la differenza principale sono i costi.' },
  { id: 'primi-passi', title: 'I primi passi, in ordine', min: 3, html: `
<p>Un ordine sensato, che molti saltano per la fretta:</p>
<ol><li><b>Estingui i debiti costosi.</b> Togliere un debito al 12% vale più di quasi qualsiasi investimento.</li>
<li><b>Metti da parte un fondo per le emergenze</b>: di solito 3-6 mesi di spese, su un conto disponibile.</li>
<li><b>Scrivi per cosa e per quando</b> ti servono gli altri soldi.</li>
<li><b>Scegli il rischio in base alla data</b>, non alla speranza. La sezione <a href="#confronta">Confronta</a> ti aiuta.</li>
<li><b>Parti con poco</b> e in modo regolare, per esempio ogni mese. Serve anche a vedere come reagisci quando scende.</li>
<li><b>Guardalo di rado.</b> Una o due volte l’anno basta.</li></ol>
<p>Una domanda utile prima di investire in azioni: se domani 1.000 € diventassero 600 €, venderesti? Se la risposta è sì, ne stai mettendo troppi.</p>
<p>Se la cifra è importante, puoi parlare con un consulente finanziario <b>indipendente</b>, pagato da te e non da chi vende i prodotti. Verifica che sia iscritto all’albo ufficiale dei consulenti finanziari.</p>`,
    q: 'Hai 2.000 € e un debito al 12% l’anno. Cosa viene prima?', a: ['Investire i 2.000 €', 'Ridurre il debito', 'Provare con la leva'], ok: 1, why: 'Ridurre il debito ti fa risparmiare il 12% l’anno senza rischio.' },
];

/** Valore finale versando una cifra ogni mese, con un rendimento annuo costante. */
export function savings(monthly, years, rate) {
  const r = (1 + rate) ** (1 / 12) - 1, n = years * 12;
  return r === 0 ? monthly * n : (monthly * ((1 + r) ** n - 1)) / r;
}

export const INVEST_GLOSSARY = [
  ['Cedola', 'Interesse pagato da un’obbligazione, di solito ogni sei mesi o ogni anno.'],
  ['Dividendo', 'Parte degli utili che un’azienda distribuisce a chi possiede le sue azioni.'],
  ['Errore del sopravvissuto', 'Guardare solo chi ce l’ha fatta e dimenticare chi ha fallito facendo lo stesso.'],
  ['Inflazione', 'Aumento dei prezzi nel tempo: con gli stessi euro compri meno cose.'],
  ['Interesse composto', 'Guadagni che, lasciati investiti, possono rendere a loro volta.'],
  ['Obbligazione', 'Prestito a uno Stato o a un’azienda, con interessi e rimborso alla scadenza.'],
  ['TER', 'Costo annuo di un fondo o di un ETF, in percentuale.'],
];
