# Práctica 3 - Sistemas Distribuidos

Aplicación distribuida para la predicción del consumo eléctrico
de un edificio de la Universidad de Alicante.

Autor: Dario Sainz Bear

## Arquitectura

- acquisition-service: obtiene los datos de Kunna, genera las
  características y almacena las muestras en MongoDB.
- prediction-service: normaliza las características, ejecuta el
  modelo ONNX y almacena las predicciones en MongoDB.
- orchestrator-service: coordina los dos microservicios anteriores.
- frontend: interfaz web desarrollada con HTML, Bootstrap y JavaScript.
- MongoDB: base de datos para la persistencia.
- Docker Compose: despliegue conjunto de los servicios.

## Configuración

Es necesario tener Docker Desktop instalado y en ejecución.

Crear los archivos de configuración a partir de los ejemplos:

    cp .env.example .env
    cp acquisition-service/.env.example acquisition-service/.env.docker

Introducir el token proporcionado en el material docente en
acquisition-service/.env.docker.

Los archivos con credenciales no se incluyen en el repositorio.

## Ejecución

Desde la raíz del proyecto:

    docker compose up --build -d

Comprobar el estado de los servicios:

    docker compose ps

Acceder a la interfaz web:

    http://localhost

## Endpoints principales

- Acquisition: GET /health y POST /samples (puerto 3001).
- Prediction: GET /health, GET /ready, GET /features y
  POST /predictions (puerto 3002).
- Orchestrator: GET /health y POST /executions (puerto 8080).
- Frontend: puerto 80.

## Observaciones

El modelo ONNX devuelve actualmente predicciones con valor cero.

Durante las pruebas de conexión con Kunna se detectaron problemas
de validación del certificado TLS. El material docente contempla
como solución temporal añadir NODE_TLS_REJECT_UNAUTHORIZED=0
al archivo acquisition-service/.env.docker.

Esta configuración es exclusivamente para el entorno docente,
ya que desactiva la verificación de certificados TLS.
En producción debe utilizarse un certificado de confianza válido.

## Detener la aplicación

    docker compose down

Los datos de MongoDB se conservan en el volumen persistente mongo-data.
