/** Search normalisation is applied to the query and rendered labels, never to stored content. */
export function normalizeEducationText(value){return value.normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/\s+/g,' ').trim()}
export function educationMatches(card,query,filters){const search=normalizeEducationText(query);return (!search||normalizeEducationText(card.text).includes(search))&&Object.entries(filters).every(([key,value])=>!value||(card[key]||[]).includes(value))}
