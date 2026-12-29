// El guion activo se resuelve con un alias de webpack (ver scripts/guion-activo.mjs).
declare module '@guion' {
  const guion: unknown;
  export default guion;
}
declare module '@narracion' {
  const narracion: unknown;
  export default narracion;
}
