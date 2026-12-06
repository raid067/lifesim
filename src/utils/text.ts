export function formatChronicleCopy(text: string, pg13Mode: boolean): string {
  if (!pg13Mode) return text;
  return text
    .replace(/\bDrug Cartel\b/gi, 'Underground Syndicate')
    .replace(/\bStreet Dealer\b/gi, 'Street Broker')
    .replace(/\bMafia\b/gi, 'Syndicate')
    .replace(/\bFound a Cult\b/gi, 'Found a Secret Society')
    .replace(/\bCult\b/gi, 'Secret Society')
    .replace(/\bPlastic Surgery\b/gi, 'Cosmetic Clinic')
    .replace(/\bCasino\b/gi, 'Arcade Lounge')
    .replace(/\bBlackjack\b/gi, 'Card Table');
}
