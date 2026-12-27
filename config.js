// Adresse der Noto-Cloud und ihr öffentlicher Schlüssel. Der Schlüssel ist kein Geheimnis: Was jemand sehen darf, prüft die Datenbank.
// Auf dem eigenen PC (localhost) läuft weiter der lokale Server.
window.NOTO = /(^|\.)localhost$|^127\./.test(location.hostname) && !/[?&]cloud/.test(location.search) ? { url: '', key: '' }
  : { url: 'https://ozzeugfaiihasrzqrqql.supabase.co', key: 'sb_publishable_vbBtJ9vq3pglAaF8V1vwCA_i7oIGw4F', mail: false }
