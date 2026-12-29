# Menga Trading

App in italiano per imparare il trading a leva con **soldi virtuali**. Nessun ordine reale, nessun broker collegato, prezzi generati al computer.

- **Simula**: prova guidata a tre domande, oppure modalità completa con posizioni long e short a leva, stop loss, chiusura forzata e diario.
- **Rischio**: quanto spesso una posizione viene chiusa d'ufficio al crescere della leva.
- **Guida**: lezioni per chi parte da zero, con domande e glossario.
- **Confronta**: investimenti dal più tranquillo al più rischioso, con fonti.
- **Soldi veri**: cosa verificare prima di aprire un conto reale.

## Avvio

```
npm start   # http://localhost:8080
npm test    # richiede Node 22 o successivo
```

Non serve installare niente né compilare: sono file statici in `docs/`, la cartella che GitHub Pages pubblica.

## Struttura

- `docs/js/engine.js`: mercato simulato, margine, costi, chiusure. Funzioni pure, coperte dai test.
- `docs/js/guide.js`, `docs/js/guide-extra.js` e `docs/js/guide-invest.js`: testi delle lezioni divisi in capitoli, glossario e fonti.
- `docs/js/compare.js`: dati del confronto. Tassi e inflazione vanno aggiornati a mano.
- `docs/js/app.js`: interfaccia. I dati restano nel browser (`localStorage`).

## Semplificazioni del simulatore

- I prezzi sono una passeggiata casuale senza tendenza: non prevedono il mercato vero.
- Spread e costi notturni sono valori di esempio, uguali per long e short.
- Il cambio di valuta non è calcolato: guadagni e perdite sono in euro.
- Il margine richiesto è esposizione diviso leva scelta. La chiusura forzata scatta quando il capitale scende al 50% del margine impegnato.

L'app è uno strumento didattico, non una consulenza finanziaria.
