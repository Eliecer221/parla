// Base de datos compartida (Supabase / PostgREST).
// Déjalo vacío para que visitas y envíos queden solo en el dispositivo.
// Rellena url y key con los datos del proyecto y todas las personas usarán la misma tabla.
// Solo va la clave pública (publishable o anon). La clave secreta nunca se pone aquí.
window.PARLA_VISITS = {
  url: 'https://stmmszwypkkkiglgcrzz.supabase.co',
  key: 'sb_publishable_YOipSYUbZoBMnoQvvuGQKA_oC4Blflc',
  table: 'visits',
};
