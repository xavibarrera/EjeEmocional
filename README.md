# Eje Personal

Aplicación web para el seguimiento diario de análisis funcional basado en el constructivismo: definición de constructos bipolares (rasgos positivos deseados frente a sus antónimos), autoevaluación diaria en escala de 10 puntos, evolución gráfica interactiva, calendario histórico y exportación de informes clínicos en PDF.

## Despliegue automático en GitHub Pages

El repositorio incluye el flujo de trabajo `.github/workflows/deploy.yml` listo para compilar y publicar automáticamente la aplicación en GitHub Pages mediante GitHub Actions.

### Pasos para publicarlo

1. Crea un nuevo repositorio en GitHub (público o privado según tu plan).
2. Sube este proyecto a la rama `main`:
   ```bash
   git init
   git add .
   git commit -m "Versión inicial de Eje Personal"
   git branch -M main
   git remote add origin https://github.com/TU_USUARIO/TU_REPOSITORIO.git
   git push -u origin main
   ```
3. En tu repositorio de GitHub, entra en **Settings → Pages**.
4. En **Build and deployment → Source**, selecciona **GitHub Actions**.
5. Cada vez que hagas `push` a `main`, la acción `Desplegar en GitHub Pages` compilará el proyecto y lo publicará en `https://TU_USUARIO.github.io/TU_REPOSITORIO/`.

## Desarrollo local

```bash
npm install
npm run dev
```
