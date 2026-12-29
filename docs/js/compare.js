// Confronto tra investimenti, dal più tranquillo al più rischioso.
// Cifre di mercato: aggiornarle insieme a CHECKED, che la pagina mostra.
export const CHECKED = 'dicembre 2026';
export const INFLATION = 0.054; // Istat, novembre 2026 su novembre 2025, dato definitivo

// worst: quota che resta nel caso brutto descritto in `bad`
export const OPTIONS = [
  { id: 'deposito', name: 'Conto deposito', risk: 'Molto basso', worst: 1, bad: 'La banca fallisce: il fondo di garanzia rimborsa fino a 100.000 €',
    what: 'Lasci i soldi in banca per un periodo, per esempio un anno, e ricevi un interesse già scritto nel contratto.',
    gives: 'Le offerte migliori a 12 mesi arrivano a circa il 4% lordo', tax: '26% sugli interessi',
    warn: 'La tutela vale fino a 100.000 € per persona e per banca. Se il conto è vincolato, potresti non poter ritirare prima o perdere gli interessi.' },
  { id: 'buoni', name: 'Buoni fruttiferi postali', risk: 'Molto basso', worst: 1, bad: 'Chiedi il rimborso in anticipo: riprendi il capitale, ma pochi interessi o nessuno',
    what: 'Li emette Cassa Depositi e Prestiti, li vende Poste e li garantisce lo Stato.',
    gives: 'Dipende dal buono e da quanto lo tieni: i più lunghi rendono di più solo verso la fine', tax: '12,5% sugli interessi',
    warn: 'Leggi il foglio informativo della serie in vendita: i rendimenti cambiano spesso.' },
  { id: 'bot', name: 'BOT, titoli di Stato fino a 12 mesi', risk: 'Basso', worst: 1, bad: 'Li tieni fino alla scadenza: lo Stato rimborsa tutto, salvo un suo fallimento',
    what: 'Presti soldi allo Stato italiano per pochi mesi. Compri a meno di 100 e alla scadenza ricevi 100.',
    gives: '3,19% lordo all’asta del 10 dicembre 2026, a 12 mesi', tax: '12,5% sugli interessi',
    warn: 'Banca o broker possono chiedere una commissione.' },
  { id: 'btp', name: 'BTP, titoli di Stato più lunghi', risk: 'Medio-basso', worst: 0.94, bad: 'I tassi salgono di un punto e vendi in anticipo un BTP a 7 anni: circa −6%',
    what: 'Presti soldi allo Stato per anni e ricevi una cedola, di solito ogni sei mesi.',
    gives: 'Circa 3,9% lordo l’anno per la scadenza 2033', tax: '12,5% su cedole e guadagni',
    warn: 'Se aspetti la scadenza ricevi il valore pieno. Se vendi prima prendi il prezzo del momento. Più la scadenza è lontana, più il prezzo oscilla.' },
  { id: 'etf', name: 'ETF azionario mondiale, senza leva', risk: 'Medio-alto', worst: 0.464, bad: 'Il calo peggiore dell’indice MSCI World in euro: −53,6% tra il 2001 e il 2009',
    what: 'Con una quota compri un pezzetto di oltre mille grandi aziende di molti Paesi.',
    gives: 'Nessuna promessa. L’indice ha reso in media circa il 6,6% l’anno dalla fine del 2000, prima dei costi e delle tasse', tax: '26% sui guadagni',
    warn: 'Ha senso solo con soldi che non ti servono per almeno dieci anni. Il passato non garantisce il futuro.' },
  { id: 'azione', name: 'Azioni di una sola azienda', risk: 'Alto', worst: 0, bad: 'L’azienda fallisce',
    what: 'Diventi proprietario di una piccola parte di un’azienda.',
    gives: 'Nessuna promessa: può moltiplicarsi o azzerarsi', tax: '26% su guadagni e dividendi',
    warn: 'Dipendi da una sola storia. Un indice con tante aziende attenua gli errori.' },
  { id: 'leva', name: 'Trading a leva (CFD)', risk: 'Molto alto', worst: 0, bad: 'Il prezzo ti va contro e il conto si azzera, anche in pochi giorni',
    what: 'Scommetti sui movimenti di prezzo con più soldi di quelli che hai. È quello che provi nel simulatore.',
    gives: 'Tra il 74% e l’89% dei conti al dettaglio in CFD perdeva denaro, secondo ESMA nel 2018', tax: '26% sui guadagni',
    warn: 'Non è un modo per far crescere i risparmi. Usa solo soldi che puoi perdere del tutto.' },
];

export const HORIZONS = [
  ['Ti servono entro un anno, o non sai quando', 'Conta poterli riprendere. Di solito si guarda a conto corrente, conto deposito svincolabile, buoni postali e BOT.'],
  ['Ti servono tra 2 e 7 anni', 'Si guarda di solito a conti deposito e titoli di Stato con scadenza vicina alla data in cui ti servono.'],
  ['Non ti servono per almeno 10 anni', 'Qui c’è il tempo di aspettare dopo un calo, quindi può trovare posto anche un ETF azionario senza leva.'],
];

export const COMPARE_SOURCES = [
  ['FITD: garanzia dei depositi fino a 100.000 €', 'https://www.fitd.it/Cosa_facciamo/Garanzia_dei_depositanti'],
  ['Borsa Italiana: asta BOT del 10 dicembre 2026', 'https://www.borsaitaliana.it/borsa/notizie/teleborsa/finanza/asta-bot-12-mesi-collocati-95-miliardi-con-rendimento-in-lieve-calo-69_2026-12-10_TLB.html'],
  ['Money.it: BOT e BTP di dicembre 2026, tasse e rischi', 'https://www.money.it/aste-bot-e-btp-del-10-e-11-dicembre-le-ultime-del-2026-quanto-rendono-eur10000-e-come-scegliere'],
  ['Poste Italiane: scheda di un buono ordinario', 'https://www.media.poste.it/f24f1bff-00fc-4132-b879-f6265fe001a5/file/SdS_BFP_Ord'],
  ['MSCI World in euro, novembre 2026', 'https://www.msci.com/documents/10199/890dd84d-3750-4656-87f2-1229ed5a5d6e'],
  ['Confcommercio: inflazione Istat di novembre 2026', 'https://www.confcommercio.it/notizie/inflazione-novembre-2026'],
  ['Facile.it: conti deposito di dicembre 2026', 'https://www.facile.it/conti/news/conti-deposito-dicembre-2026.html'],
];

/** Quanto servirà tra un anno per comprare le stesse cose, e quanto resta di un deposito al tasso dato, tolti tasse e bollo dello 0,2%. */
export const afterYear = (amount, rate, tax = 0.26) => ({ needed: amount * (1 + INFLATION), have: amount * (1 + rate * (1 - tax) - 0.002) });
