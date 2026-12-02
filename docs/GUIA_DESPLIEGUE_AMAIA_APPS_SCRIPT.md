# Guía de Despliegue: AMAIA 2.0 con Google Apps Script + AI Studio (Gratuito)

Esta guía explica cómo activar el asistente **AMAIA** en los tres monitores (**Inversión**, **Regalías SGR** y **Pobreza IPM**) sin exponer la API Key en GitHub Pages y utilizando **Google Apps Script** (incluido en Google Workspace Standard).

---

## Paso 1: Generar la API Key en Google AI Studio
1. Ingresa a [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey).
   - *Nota:* Si tu cuenta de Google Workspace Standard muestra acceso restringido, el administrador de TIC puede habilitar *Google AI Studio* en **Consola de Admin → Servicios adicionales de Google**, o puedes generar la clave desde una cuenta Google personal.
2. Haz clic en **Create API key** y copia la clave generada (empieza por `AIza...`).

---

## Paso 2: Crear el Proxy en Google Apps Script
1. Abre [https://script.google.com](https://script.google.com) con tu cuenta de Google Workspace Standard.
2. Crea un **Nuevo proyecto** y nómbralo `AMAIA Proxy — Monitor Tolima`.
3. Borra el contenido inicial de `Código.gs` y pega todo el contenido del archivo [`scripts/amaia_apps_script.gs`](../scripts/amaia_apps_script.gs).
4. Guarda el proyecto (`Ctrl + S`).

---

## Paso 3: Guardar la API Key de forma privada
1. En el menú izquierdo de Apps Script, abre **Configuración del proyecto** (ícono de engranaje).
2. Baja hasta **Propiedades de la secuencia de comandos** y haz clic en **Agregar propiedad de la secuencia de comandos**:
   - **Propiedad:** `GEMINI_API_KEY`
   - **Valor:** pega tu clave `AIza...`
3. Haz clic en **Guardar propiedades de la secuencia de comandos**.

---

## Paso 4: Publicar como Aplicación Web
1. Haz clic en **Implementar → Nueva implementación**.
2. En tipo de implementación, selecciona **Aplicación web**.
3. Configura:
   - **Descripción:** `AMAIA Proxy v1`
   - **Ejecutar como:** `Yo`
   - **Quién tiene acceso:** `Cualquier persona` *(necesario para que el portal público en GitHub Pages pueda consultarlo sin pedir inicio de sesión)*.
4. Haz clic en **Implementar**, autoriza los permisos cuando Google lo solicite y copia la **URL de la aplicación web** (termina en `/exec`).
5. *Verificación rápida:* Abre esa URL `/exec` en una pestaña del navegador; deberías ver:
   ```json
   {"ok":true,"service":"AMAIA Proxy — Gobernación del Tolima","configured":true,"models":["gemini-2.5-flash","gemini-2.5-flash-lite"]}
   ```

---

## Paso 5: Conectar la URL en el Monitor Territorial
1. Abre [`assets/js/amaia.js`](../assets/js/amaia.js).
2. Pega tu URL `/exec` en la constante `AMAIA_ENDPOINT_URL`:
   ```js
   const AMAIA_ENDPOINT_URL = 'https://script.google.com/macros/s/TU_ID_AQUI/exec';
   ```
3. Guarda, realiza `commit` y `push` a GitHub.

> **Prueba rápida sin editar código:** También puedes probar tu URL temporalmente desde la consola del navegador ejecutando:
> ```js
> localStorage.setItem('AMAIA_ENDPOINT_URL', 'https://script.google.com/macros/s/TU_ID_AQUI/exec');
> location.reload();
> ```
