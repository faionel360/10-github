# 10% versión 0.1

Versión resumida de la calculadora semanal del 10%. Funciona en el navegador, sin instalar nada.

1. **Bitácora:** anota el 10% AM y PM, de miércoles a martes.
2. **Cuadro:** carga el PDF original de la semana.
3. **Comprobación de cuadro:** toca el botón y sale el descuadre, con la mitad por turno, el día ajustado, la venta total y el cuadro 10% final.

## Cálculo

- Cafetería − 10% AM y Especies − 10% PM, cada día.
- Descuadre = suma de los días positivos − suma de los días negativos, con su signo.
- La mitad va a cada turno: si es negativo se resta a su día más alto; si es positivo se suma a su día más bajo.
- Todo se calcula en céntimos enteros. Si el descuadre es impar, el céntimo que sobra va a AM.

## Datos

Cada semana queda guardada; al pie están los botones para cambiar de semana y reiniciar. Los montos se guardan solo en el navegador de cada dispositivo. No se suben a GitHub ni se comparten entre dispositivos. **No agregues cuadros, montos ni nombres a este repositorio.**

## Publicar

En GitHub: Settings → Pages → Deploy from a branch → `main` / root.

La lectura del PDF usa [pdf.js](https://mozilla.github.io/pdf.js/) (licencia Apache 2.0, en `lib/`).
